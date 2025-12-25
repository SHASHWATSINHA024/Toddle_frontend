import { useState, useRef, useEffect } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const ModuleItem = ({ item, onDelete, onEdit }) => {
  const [isOptionsOpen, setIsOptionsOpen] = useState(false);
  const optionsRef = useRef(null);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: item.id,
    data: {
      type: 'item',
      item,
      moduleId: item.moduleId,
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (optionsRef.current && !optionsRef.current.contains(event.target)) {
        setIsOptionsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleDelete = (e) => {
    e.stopPropagation();
    onDelete(item.id);
    setIsOptionsOpen(false);
  };

  const handleEdit = (e) => {
    e.stopPropagation();
    onEdit(item);
    setIsOptionsOpen(false);
  };

  const toggleOptions = (e) => {
    e.stopPropagation();
    setIsOptionsOpen(!isOptionsOpen);
  };

  const renderContent = () => {
    if (item.type === 'link') {
      return (
        <>
          <div className="item-icon">
            <span className="icon-link">🔗</span>
          </div>
          <div className="item-info">
            <h4 className="item-title">{item.title}</h4>
            <a
              href={item.url}
              className="item-url"
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
            >
              {item.url}
            </a>
          </div>
        </>
      );
    }

    if (item.type === 'file') {
      return (
        <>
          <div className="item-icon">
            <span className="icon-file">📄</span>
          </div>
          <div className="item-info">
            <h4 className="item-title">{item.title}</h4>
            <p className="item-details">
              {item.fileName} ({Math.round(item.fileSize / 1024)} KB)
            </p>
          </div>
        </>
      );
    }
    return null;
  };

  return (
    <div
      className="module-item"
      ref={setNodeRef}
      style={style}
    >
      <div className="drag-handle" {...attributes} {...listeners}>
        <span className="drag-icon">⠿</span>
      </div>
      <div className="item-content">{renderContent()}</div>
      <div className="item-actions" ref={optionsRef}>
        <button className="btn-options" onClick={toggleOptions}>
          <span className="options-icon">⋮</span>
        </button>
        {isOptionsOpen && (
          <div className="options-menu">
            <button className="option-item" onClick={handleEdit}>
              <span className="option-icon">✏️</span>
              Edit
            </button>
            <button className="option-item delete" onClick={handleDelete}>
              <span className="option-icon">🗑️</span>
              Delete
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ModuleItem;
