import { useState, useEffect } from 'react';

const UploadModal = ({ isOpen, onClose, onSave, item }) => {
  const [fileTitle, setFileTitle] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (item) {
      setFileTitle(item.title || '');
      // We can't easily set the selectedFile for an existing item
      // but we can allow renaming the title.
      setSelectedFile(null);
    } else {
      setFileTitle('');
      setSelectedFile(null);
    }
    setError('');
  }, [item, isOpen]);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];

      // Validation: PDF or Image, max 10MB
      const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/gif'];
      const maxSize = 10 * 1024 * 1024; // 10MB

      if (!allowedTypes.includes(file.type)) {
        setError('Please upload a PDF or an image (JPEG, PNG, GIF).');
        setSelectedFile(null);
        return;
      }

      if (file.size > maxSize) {
        setError('File size exceeds 10MB limit.');
        setSelectedFile(null);
        return;
      }

      setSelectedFile(file);
      setError('');
      if (!fileTitle) {
        setFileTitle(file.name.split('.').slice(0, -1).join('.'));
      }
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (item) {
      onSave({
        id: item.id,
        title: fileTitle.trim(),
      });
    } else if (selectedFile) {
      onSave({
        id: Date.now().toString(),
        type: 'file',
        title: fileTitle.trim(),
        fileName: selectedFile.name,
        fileSize: selectedFile.size,
        fileType: selectedFile.type,
      });
    }

    setFileTitle('');
    setSelectedFile(null);
    setError('');
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2>{item ? 'Edit file' : 'Upload file'}</h2>
          <button className="modal-close" onClick={onClose}>
            ×
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label htmlFor="file-title">File title</label>
              <input
                id="file-title"
                type="text"
                value={fileTitle}
                onChange={(e) => setFileTitle(e.target.value)}
                placeholder="File title"
                className="form-input"
                autoFocus
              />
            </div>
            {!item && (
              <div className="form-group">
                <label htmlFor="file-upload">Select file</label>
                <input
                  id="file-upload"
                  type="file"
                  onChange={handleFileChange}
                  className={`file-input ${error ? 'input-error' : ''}`}
                  accept=".pdf,image/*"
                />
                {error && <p className="error-message">{error}</p>}
                {selectedFile && (
                  <div className="selected-file">
                    <span className="file-name">{selectedFile.name}</span>
                    <span className="file-size">
                      ({Math.round(selectedFile.size / 1024)} KB)
                    </span>
                  </div>
                )}
              </div>
            )}
            {item && (
              <div className="item-info-static">
                <p><strong>File:</strong> {item.fileName}</p>
              </div>
            )}
          </div>
          <div className="modal-footer">
            <button type="button" className="btn-cancel" onClick={onClose}>
              Cancel
            </button>
            <button
              type="submit"
              className="btn-create"
              disabled={!fileTitle.trim() || (!item && !selectedFile)}
            >
              {item ? 'Save changes' : 'Upload'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UploadModal;
