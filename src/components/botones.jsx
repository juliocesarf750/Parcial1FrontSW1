import React from 'react';

const RelationshipButtons = ({ onSelectRelationship }) => {
  const relationships = [
    { type: 'composition', label: 'Composición' },
    { type: 'aggregation', label: 'Agregación' },
    { type: 'association', label: 'Asociación' },
    { type: 'generalization', label: 'Generalización' },
    { type: 'realization', label: 'Realización' },
    { type: 'dependency', label: 'Dependencia' },
    { type: 'association_class', label: 'Clase de Asociación' }
  ];

  return (
    <div className="relationship-buttons">
      {relationships.map(rel => (
        <button
          key={rel.type}
          onClick={() => onSelectRelationship(rel.type)}
          className="relationship-button"
        >
          {rel.label}
        </button>
      ))}
    </div>
  );
};

export default RelationshipButtons;