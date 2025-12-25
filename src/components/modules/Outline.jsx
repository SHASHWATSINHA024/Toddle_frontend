import { useState, useEffect } from 'react';

const Outline = ({ modules, activeModuleId, onModuleClick }) => {
    return (
        <div className="outline-sidebar">
            <h3 className="outline-title">Outline</h3>
            <div className="outline-list">
                {modules.map((module) => (
                    <button
                        key={module.id}
                        className={`outline-item ${activeModuleId === module.id ? 'active' : ''}`}
                        onClick={() => onModuleClick(module.id)}
                    >
                        <span className="outline-icon">📄</span>
                        <span className="outline-name">{module.name}</span>
                    </button>
                ))}
                {modules.length === 0 && (
                    <p className="outline-empty">No modules added yet</p>
                )}
            </div>
        </div>
    );
};

export default Outline;
