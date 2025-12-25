import { useState, useEffect } from 'react';

const LinkModal = ({ isOpen, onClose, onSave, item }) => {
  const [linkTitle, setLinkTitle] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (item) {
      setLinkTitle(item.title || '');
      setLinkUrl(item.url || '');
    } else {
      setLinkTitle('');
      setLinkUrl('');
    }
    setError('');
  }, [item, isOpen]);

  const validateUrl = (url) => {
    try {
      new URL(url);
      return true;
    } catch (e) {
      return false;
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validateUrl(linkUrl)) {
      setError('Please enter a valid URL (e.g., https://example.com)');
      return;
    }

    onSave({
      id: item?.id || Date.now().toString(),
      type: 'link',
      title: linkTitle.trim(),
      url: linkUrl.trim(),
    });
    setLinkTitle('');
    setLinkUrl('');
    setError('');
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2>{item ? 'Edit link' : 'Add a link'}</h2>
          <button className="modal-close" onClick={onClose}>
            ×
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label htmlFor="link-title">Link title</label>
              <input
                id="link-title"
                type="text"
                value={linkTitle}
                onChange={(e) => setLinkTitle(e.target.value)}
                placeholder="Link title"
                className="form-input"
                autoFocus
              />
            </div>
            <div className="form-group">
              <label htmlFor="link-url">URL</label>
              <input
                id="link-url"
                type="text"
                value={linkUrl}
                onChange={(e) => {
                  setLinkUrl(e.target.value);
                  setError('');
                }}
                placeholder="https://example.com"
                className={`form-input ${error ? 'input-error' : ''}`}
              />
              {error && <p className="error-message">{error}</p>}
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn-cancel" onClick={onClose}>
              Cancel
            </button>
            <button
              type="submit"
              className="btn-create"
              disabled={!linkTitle.trim() || !linkUrl.trim()}
            >
              {item ? 'Save changes' : 'Add link'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LinkModal;
