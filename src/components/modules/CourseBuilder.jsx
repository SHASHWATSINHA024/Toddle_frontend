import { useState, useEffect, useRef, useCallback } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';

import useCourseData from '../../hooks/useCourseData';

import EmptyState from '../ui/EmptyState';
import Header from '../ui/Header';

import LinkModal from './LinkModal';
import ModuleCard from './ModuleCard';
import ModuleModal from './ModuleModal';
import UploadModal from './UploadModal';
import ModuleItem from './ModuleItem';
import Outline from './Outline';

const CourseBuilder = () => {
  const {
    modules,
    items,
    allModules,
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
  } = useCourseData();

  const [isModuleModalOpen, setIsModuleModalOpen] = useState(false);
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  const [currentModule, setCurrentModule] = useState(null);
  const [currentModuleId, setCurrentModuleId] = useState(null);
  const [currentItem, setCurrentItem] = useState(null);
  const [activeModuleId, setActiveModuleId] = useState(null);

  const moduleRefs = useRef({});

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (!over) return;

    if (active.id !== over.id) {
      if (active.data.current.type === 'module' && over.data.current.type === 'module') {
        reorderModules(active.id, over.id);
      } else if (active.data.current.type === 'item') {
        const overModuleId = over.data.current.type === 'module' ? over.id : over.data.current.moduleId;
        moveItem(active.id, overModuleId, over.id);
      }
    }
  };

  const handleModuleClick = (moduleId) => {
    const element = moduleRefs.current[moduleId];
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  useEffect(() => {
    const observerOptions = {
      root: null,
      rootMargin: '-20% 0px -70% 0px',
      threshold: 0,
    };

    const observerCallback = (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveModuleId(entry.target.id);
        }
      });
    };

    const observer = new IntersectionObserver(observerCallback, observerOptions);
    Object.values(moduleRefs.current).forEach((ref) => {
      if (ref) observer.observe(ref);
    });

    return () => observer.disconnect();
  }, [modules]);

  const handleAddClick = (type) => {
    setCurrentModuleId(null);
    setCurrentItem(null);
    if (type === 'module') {
      setCurrentModule(null);
      setIsModuleModalOpen(true);
    } else if (type === 'link') {
      setIsLinkModalOpen(true);
    } else if (type === 'upload') {
      setIsUploadModalOpen(true);
    }
  };

  const handleCloseModuleModal = () => {
    setIsModuleModalOpen(false);
    setCurrentModule(null);
  };

  const handleCloseLinkModal = () => {
    setIsLinkModalOpen(false);
    setCurrentModuleId(null);
    setCurrentItem(null);
  };

  const handleCloseUploadModal = () => {
    setIsUploadModalOpen(false);
    setCurrentModuleId(null);
    setCurrentItem(null);
  };

  const handleSaveModule = (module) => {
    if (currentModule) {
      updateModule(module.id, module.name);
    } else {
      addModule(module.name);
    }
    setIsModuleModalOpen(false);
    setCurrentModule(null);
  };

  const handleEditModule = (module) => {
    setCurrentModule(module);
    setIsModuleModalOpen(true);
  };

  const handleAddItem = (moduleId, type) => {
    setCurrentModuleId(moduleId);
    setCurrentItem(null);
    if (type === 'link') {
      setIsLinkModalOpen(true);
    } else if (type === 'file') {
      setIsUploadModalOpen(true);
    }
  };

  const handleEditItem = (item) => {
    setCurrentItem(item);
    setCurrentModuleId(item.moduleId);
    if (item.type === 'link') {
      setIsLinkModalOpen(true);
    } else if (item.type === 'file') {
      setIsUploadModalOpen(true);
    }
  };

  const handleSaveLink = (linkItem) => {
    if (currentItem) {
      updateItem(currentItem.id, { title: linkItem.title, url: linkItem.url });
    } else {
      addItem({ ...linkItem, moduleId: currentModuleId });
    }
    setIsLinkModalOpen(false);
    setCurrentModuleId(null);
    setCurrentItem(null);
  };

  const handleSaveUpload = (fileItem) => {
    if (currentItem) {
      updateItem(currentItem.id, { title: fileItem.title });
    } else {
      addItem({ ...fileItem, moduleId: currentModuleId });
    }
    setIsUploadModalOpen(false);
    setCurrentModuleId(null);
    setCurrentItem(null);
  };

  const rootItems = items.filter((item) => !item.moduleId);

  return (
    <div className="course-builder-layout">
      <Outline
        modules={allModules}
        activeModuleId={activeModuleId}
        onModuleClick={handleModuleClick}
      />
      <div className="course-builder-main">
        <Header onAddClick={handleAddClick} onSearch={setSearchQuery} />

        <div className="builder-content">
          {modules.length === 0 && rootItems.length === 0 ? (
            <EmptyState />
          ) : (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <div className="module-list">
                <SortableContext
                  items={modules.map((m) => m.id)}
                  strategy={verticalListSortingStrategy}
                >
                  {modules.map((module) => (
                    <div
                      key={module.id}
                      id={module.id}
                      ref={(el) => (moduleRefs.current[module.id] = el)}
                    >
                      <ModuleCard
                        module={module}
                        items={items}
                        onEdit={handleEditModule}
                        onDelete={deleteModule}
                        onAddItem={handleAddItem}
                        onDeleteItem={deleteItem}
                        onEditItem={handleEditItem}
                      />
                    </div>
                  ))}
                </SortableContext>
                {rootItems.length > 0 && (
                  <div className="root-items">
                    <SortableContext
                      items={rootItems.map((i) => i.id)}
                      strategy={verticalListSortingStrategy}
                    >
                      {rootItems.map((item) => (
                        <ModuleItem
                          key={item.id}
                          item={item}
                          onDelete={deleteItem}
                          onEdit={handleEditItem}
                        />
                      ))}
                    </SortableContext>
                  </div>
                )}
              </div>
            </DndContext>
          )}
        </div>
      </div>

      <ModuleModal
        isOpen={isModuleModalOpen}
        onClose={handleCloseModuleModal}
        onSave={handleSaveModule}
        module={currentModule}
      />

      <LinkModal
        isOpen={isLinkModalOpen}
        onClose={handleCloseLinkModal}
        onSave={handleSaveLink}
        item={currentItem}
      />

      <UploadModal
        isOpen={isUploadModalOpen}
        onClose={handleCloseUploadModal}
        onSave={handleSaveUpload}
        item={currentItem}
      />
    </div>
  );
};

export default CourseBuilder;
