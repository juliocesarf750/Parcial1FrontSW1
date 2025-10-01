import React, { useEffect, useRef } from 'react';
import * as go from 'gojs';

const GojsDiagram = () => {
  const diagramRef = useRef(null);
  const paletteRef = useRef(null);
  const saveButtonRef = useRef(null);
  const myDiagramRef = useRef(null); // Referencia para myDiagram

  const initialModel = {
    class: "go.GraphLinksModel",
    linkLabelKeysProperty: "labelKeys",
    nodeDataArray: [
      { key: 1, category:'',color: 'lightblue', loc: '29 14' ,padres:[1,2]},
      { key: 2, category:'', color: 'orange', loc: '129 14' ,padres:[1,2]},
      { key: 3, category:'', color: 'lightgreen', loc: '29 106',padres:[1,2] },
      { key: 4, category: 'LinkLabel',color: '', loc: '20 200'  ,padres:[1,2]},
      
    ],
    linkDataArray: [
      { from: 1, to: 2, labelKeys: [4] ,category:''},
      { from: 4, to: 3, labelKeys: [], category:'SegmentedLine'}
    ]
  };

  // Manejo del evento drop para añadir un nuevo nodo en la posición correcta
  const handleDrop = (e) => {
    e.preventDefault();

    // Obtener las coordenadas de soltar el nodo en el canvas de GoJS
    const diagram = myDiagramRef.current;
    const dropPoint = diagram.transformViewToDoc(new go.Point(e.clientX, e.clientY));

    const newNodeData = {
      key: Math.random().toString(36).substr(2, 9), // Generar clave única
      loc: go.Point.stringify(dropPoint), // Usar la ubicación de soltar
      color: 'pink'
    };

    diagram.startTransaction('add node');
    diagram.model.addNodeData(newNodeData);
    diagram.commitTransaction('add node');
    console.log(newNodeData);
  };

  useEffect(() => {


    
    function init() {
      const myDiagram = new go.Diagram(diagramRef.current, {
        LinkDrawn: maybeChangeLinkCategory,
        LinkRelinked: maybeChangeLinkCategory,
        'undoManager.isEnabled': true
      });

      myDiagramRef.current = myDiagram; // Asignar a la referencia

      myDiagram.addDiagramListener('Modified', (e) => {
        if (saveButtonRef.current) saveButtonRef.current.disabled = !myDiagram.isModified;
        var idx = document.title.indexOf('*');
        if (myDiagram.isModified) {
          if (idx < 0) document.title += '*';
        } else {
          if (idx >= 0) document.title = document.title.slice(0, idx);
        }
      });

    

      if (diagramRef.current) {
        diagramRef.current.addEventListener('drop', handleDrop);
      }

      myDiagram.nodeTemplate = new go.Node('Auto', {
        locationSpot: go.Spot.Center,
        layerName: 'Background',
        position: new go.Point(0, 0)
      })
        .bindTwoWay('location', 'loc', go.Point.parse, go.Point.stringify)
        .add(
          new go.Shape('RoundedRectangle', {
            fill: 'white',
            stroke: null,
            portId: '',
            fromLinkable: true,
            toLinkable: true,
            cursor: 'pointer'
          })
            .bind('fill', 'color'),
          new go.TextBlock( "position",{ margin: 8 , editable: true})
            .bind('text', 'key')
        );

   

      myDiagram.nodeTemplateMap.add('LinkLabel',
        new go.Node({
          selectable: false,
          avoidable: false,
          layerName: 'Foreground'
        })
          .add(
            new go.Shape('Ellipse', {
              width: 5,
              height: 5,
              stroke: null,
              portId: '',
              fromLinkable: true,
              toLinkable: true,
              cursor: 'pointer'
            })
          )
      );

   // Plantilla para enlace sólido
myDiagram.linkTemplate =
new go.Link({ relinkableFrom: true, relinkableTo: true })
  .add(
    new go.Shape({ stroke: '#2E68CC', strokeWidth: 2 }), // Línea sólida
    new go.Shape({ fill: '#2E68CC', stroke: null, toArrow: '' }) // Flecha al final
  );

// Plantilla para enlace segmentado
myDiagram.linkTemplateMap.add('SegmentedLine',
new go.Link({ relinkableFrom: true, relinkableTo: true })
  .add(
    new go.Shape({ stroke: '#2E68CC', strokeWidth: 2, strokeDashArray: [4, 4] }), // Línea segmentada
    new go.Shape({ fill: '#2E68CC', stroke: null, toArrow: '' }) // Flecha al final
  )
);

      

 
        

     

      myDiagram.model = new go.GraphLinksModel(initialModel);


      load();
    }

    function maybeChangeLinkCategory(e) {
      var link = e.subject;
      console.log(link.data);
      console.log(link.fromNode);

    }

    function save() {
      const myDiagram = myDiagramRef.current;
      if (myDiagram) {
        localStorage.setItem('diagramModel', myDiagram.model.toJson());
        myDiagram.isModified = false;
      }
    }

    function load() {
      const myDiagram = myDiagramRef.current;
      const savedModel = localStorage.getItem('diagramModel');
      if (savedModel && myDiagram) {
        myDiagram.model = go.Model.fromJson(savedModel);
      }
    }

    init();

    return () => {
      if (myDiagramRef.current) {
        myDiagramRef.current.div = null;
      }
      if (diagramRef.current) {
        diagramRef.current.removeEventListener('drop', handleDrop);
      }
    };
  }, []);

  const handleDragStart = (e) => {
    e.dataTransfer.setData('text', 'NewClass');
  };

  return (
    <div style={{ display: 'flex' }}>
      <div style={{ width: '200px', marginRight: '10px' }}>
        <div
          draggable
          onDragStart={handleDragStart}
          style={{ marginBottom: '10px', padding: '10px', background: '#ddd', cursor: 'grab' }}
        >
          New Class
        </div>
      </div>
      <div
        ref={diagramRef}
        style={{ flex: 1, width: '100%', height: '400px', border: '1px solid black' }}
        onDragOver={(e) => e.preventDefault()} // Para permitir el drop
      ></div>
      <button ref={saveButtonRef} onClick={() => save()}>Guardar</button>
    </div>
  );
};

export default GojsDiagram;
