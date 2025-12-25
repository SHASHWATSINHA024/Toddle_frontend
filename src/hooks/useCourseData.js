import { useReducer, useCallback, useMemo, useEffect, useState } from 'react';

// Action Types
const ACTIONS = {
  ADD_MODULE: 'ADD_MODULE',
  UPDATE_MODULE: 'UPDATE_MODULE',
  DELETE_MODULE: 'DELETE_MODULE',
  REORDER_MODULES: 'REORDER_MODULES',
  ADD_ITEM: 'ADD_ITEM',
  UPDATE_ITEM: 'UPDATE_ITEM',
  DELETE_ITEM: 'DELETE_ITEM',
  MOVE_ITEM: 'MOVE_ITEM',
  SET_INITIAL_STATE: 'SET_INITIAL_STATE',
};

const courseReducer = (state, action) => {
  switch (action.type) {
    case ACTIONS.SET_INITIAL_STATE:
      return action.payload;

    case ACTIONS.ADD_MODULE:
      return {
        ...state,
        modules: [...state.modules, action.payload],
      };

    case ACTIONS.UPDATE_MODULE:
      return {
        ...state,
        modules: state.modules.map((m) =>
          m.id === action.payload.id ? { ...m, name: action.payload.name } : m
        ),
      };

    case ACTIONS.DELETE_MODULE:
      return {
        ...state,
        modules: state.modules.filter((m) => m.id !== action.payload),
        items: state.items.filter((item) => item.moduleId !== action.payload),
      };

    case ACTIONS.REORDER_MODULES: {
      const { activeId, overId } = action.payload;
      const oldIndex = state.modules.findIndex((m) => m.id === activeId);
      const newIndex = state.modules.findIndex((m) => m.id === overId);
      const newModules = [...state.modules];
      const [movedModule] = newModules.splice(oldIndex, 1);
      newModules.splice(newIndex, 0, movedModule);
      return { ...state, modules: newModules };
    }

    case ACTIONS.ADD_ITEM:
      return {
        ...state,
        items: [...state.items, action.payload],
      };

    case ACTIONS.UPDATE_ITEM:
      return {
        ...state,
        items: state.items.map((item) =>
          item.id === action.payload.id ? { ...item, ...action.payload.updates } : item
        ),
      };

    case ACTIONS.DELETE_ITEM:
      return {
        ...state,
        items: state.items.filter((item) => item.id !== action.payload),
      };

    case ACTIONS.MOVE_ITEM: {
      const { itemId, newModuleId, overId } = action.payload;
      const itemIndex = state.items.findIndex((i) => i.id === itemId);
      if (itemIndex === -1) return state;

      const newItems = [...state.items];
      const item = { ...newItems[itemIndex], moduleId: newModuleId };
      newItems.splice(itemIndex, 1);

      if (overId) {
        const overIndex = newItems.findIndex((i) => i.id === overId);
        newItems.splice(overIndex !== -1 ? overIndex : newItems.length, 0, item);
      } else {
        newItems.push(item);
      }
      return { ...state, items: newItems };
    }

    default:
      return state;
  }
};

const INITIAL_STATE = {
  modules: [],
  items: [],
};

const useCourseData = () => {
  const [state, dispatch] = useReducer(courseReducer, INITIAL_STATE);
  const [searchQuery, setSearchQuery] = useState('');

  // Persistence
  useEffect(() => {
    const savedData = localStorage.getItem('course-builder-data');
    if (savedData) {
      try {
        dispatch({ type: ACTIONS.SET_INITIAL_STATE, payload: JSON.parse(savedData) });
      } catch (e) {
        console.error('Failed to load course data', e);
      }
    }
  }, []);

  useEffect(() => {
    if (state !== INITIAL_STATE) {
      localStorage.setItem('course-builder-data', JSON.stringify(state));
    }
  }, [state]);

  // Module Actions
  const addModule = useCallback((name) => {
    dispatch({
      type: ACTIONS.ADD_MODULE,
      payload: { id: `module-${Date.now()}`, name, type: 'module' },
    });
  }, []);

  const updateModule = useCallback((id, name) => {
    dispatch({ type: ACTIONS.UPDATE_MODULE, payload: { id, name } });
  }, []);

  const deleteModule = useCallback((id) => {
    dispatch({ type: ACTIONS.DELETE_MODULE, payload: id });
  }, []);

  const reorderModules = useCallback((activeId, overId) => {
    dispatch({ type: ACTIONS.REORDER_MODULES, payload: { activeId, overId } });
  }, []);

  // Item Actions
  const addItem = useCallback((item) => {
    dispatch({
      type: ACTIONS.ADD_ITEM,
      payload: { ...item, id: `item-${Date.now()}` },
    });
  }, []);

  const updateItem = useCallback((id, updates) => {
    dispatch({ type: ACTIONS.UPDATE_ITEM, payload: { id, updates } });
  }, []);

  const deleteItem = useCallback((id) => {
    dispatch({ type: ACTIONS.DELETE_ITEM, payload: id });
  }, []);

  const moveItem = useCallback((itemId, newModuleId, overId) => {
    dispatch({ type: ACTIONS.MOVE_ITEM, payload: { itemId, newModuleId, overId } });
  }, []);

  // Search Logic
  const filteredData = useMemo(() => {
    const { modules, items } = state;
    if (!searchQuery.trim()) return { modules, items };

    const query = searchQuery.toLowerCase();
    const matchedItems = items.filter(
      (item) =>
        item.title.toLowerCase().includes(query) ||
        (item.fileName && item.fileName.toLowerCase().includes(query))
    );

    const matchedModuleIds = new Set(matchedItems.map((item) => item.moduleId).filter(Boolean));
    const matchedModules = modules.filter(
      (m) => m.name.toLowerCase().includes(query) || matchedModuleIds.has(m.id)
    );

    const finalItems = items.filter((item) => {
      const isItemMatch = matchedItems.some((mi) => mi.id === item.id);
      const isParentModuleMatch = modules.some(
        (m) => m.id === item.moduleId && m.name.toLowerCase().includes(query)
      );
      return isItemMatch || isParentModuleMatch;
    });

    return { modules: matchedModules, items: finalItems };
  }, [state, searchQuery]);

  return {
    modules: filteredData.modules,
    items: filteredData.items,
    allModules: state.modules,
    searchQuery,
    setSearchQuery,
    addModule,
    updateModule,
    deleteModule,
    reorderModules,
    addItem,
    updateItem,
    deleteItem,
    moveItem,
  };
};

export default useCourseData;
