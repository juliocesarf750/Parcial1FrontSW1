import React, { useContext, useEffect, useRef, useState } from 'react';
import Swal from 'sweetalert2'
import Avatar from '@mui/material/Avatar';
import Stack from '@mui/material/Stack';
import { deepOrange, deepPurple } from '@mui/material/colors';
import * as go from 'gojs';
import './style.css';
import { ExportarXMI } from './exportarxmi';
import { io } from 'socket.io-client';
import { useNavigate, useParams } from 'react-router-dom';
import { actualizarProyecto, geminiIAfLUJO, obtenerProyecto } from '../api/proyectos.api';
import { obtenerPermisosDelUsuario } from '../api/compartirProyectos.api';
import { DiagramaContex } from '../context/diagrama.context';
import { crearNodo, obternerNodos } from '../api/nodo.api';
import { obtenerLinks } from '../api/links.api';
import SimpleBackdrop from './backdrop';
import { generarProyectoSprintBoot } from '../api/generarproyectosprintboot.api';
import { ImportarXML } from './importarxmi';
import GeminiChat from './geminiIA';


//const socket = io('http://localhost:3000');
//const socket = io('https://diagramadordeclasesback-1.onrender.com');
const socket = io('https://parcial1backsw1.onrender.com');



const MyDiagram = () => {



  const {permiso,verificar,proyecto,datosdelproyecto,jsonResult,diagramRef} = useContext(DiagramaContex);
  const [cargando,setcargando]=useState(false);
  const [jsonclases,setjsonclases]=useState([]);
  const [jsonrelaciones,setjsonrelaciones]=useState([]);
  const params = useParams();
  const navigate = useNavigate();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

   
  
  const iralproyecto = async () => {
    setcargando(true);
    const nodos = await obternerNodos(ID_proyecto);
    const links = await obtenerLinks(ID_proyecto);
    localStorage.setItem('nodos', JSON.stringify(nodos.data));
    localStorage.setItem('links', JSON.stringify(links.data));
    setcargando(false);
  }
 

  const ID_proyecto = params.id_board;
  const ID_usuario = localStorage.getItem('id');
  const datosuser = JSON.parse(localStorage.getItem('datosuser'));
  const [selectedNode, setSelectedNode] = useState(null);
  const [attributeName, setAttributeName] = useState('');
  const [attributeType, setAttributeType] = useState('int');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isMethodModalOpen, setIsMethodModalOpen] = useState(false);
  const [methodName, setMethodName] = useState('');
  const [attributeAccess, setAttributeAccess] = useState('public');  
  const [returnType, setReturnType] = useState('void');
  const [relationshipType, setRelationshipType] = useState('association');
  const [connectedClients, setConnectedClients] = useState([]);

  useEffect(()=>{
    datosdelproyecto(ID_proyecto);
    iralproyecto();
  },[]);
 
 
  useEffect(() => {
    verificar(ID_proyecto, ID_usuario);
  }, [ID_proyecto, ID_usuario, verificar]);


  useEffect(() => {
    // indicacion de union a la sala del proyecto
    socket.emit('joinBoard', { boardId: ID_proyecto, userId:ID_usuario });
    socket.on('clientsInBoard', (clients) => {
       setConnectedClients(clients);
      
     });
    


 // Escuchar cuando un cliente se desconecta
 socket.on('clientDisconnected', (clientId) => {
  setConnectedClients((prevClients) => prevClients.filter(id => id !== clientId));
});



    if (!diagramRef.current) return;

    const $ = go.GraphObject.make;

    const myDiagram = $(go.Diagram, diagramRef.current, {
      "undoManager.isEnabled": true,
      "linkingTool.isEnabled": true, 
      "relinkingTool.isEnabled":true,
      "draggingTool.isEnabled":true,
      "allowMove": true,
      "allowZoom": true,
      "allowHorizontalScroll": true,
      "allowVerticalScroll": true,
      "isReadOnly": !permiso,
      "initialContentAlignment": go.Spot.Center,
      "animationManager.initialAnimationStyle": go.AnimationStyle.None,
      "animationManager.isEnabled": true
    });

    //estilo de mi pizarra
    myDiagram.grid.visible = true;
    myDiagram.grid.gridCellSize = new go.Size(15, 15);
    myDiagram.grid.gridOrigin = new go.Point(0, 0);
    myDiagram.grid.background = "white";


    myDiagram.addDiagramListener("SelectionMoved", (e) => {
      console.log("SelectionMoved event fired");

      const movedParts = e.subject;

    
      if (movedParts instanceof go.Set) {
        movedParts.each(part => {
          if (part instanceof go.Part) {
            console.log("Moved part:", part);
            console.log("Node data:", part.data);
          
            let newLoc = part.position;
            newLoc = new go.Point(newLoc.x + 63, newLoc.y + 55);
            const nodeDataWithNewLoc = {
              ...part.data,
              loc: go.Point.stringify(newLoc)
            };
            console.log("Nodo movido:", JSON.stringify(nodeDataWithNewLoc, null, 2));
            socket.emit('nodeMoved', nodeDataWithNewLoc);
            updateLocalStorage(nodeDataWithNewLoc);
          } else {
            console.error("Item in movedParts is not an instance of go.Part.");
          }
        });
      } else {
        console.error("e.subject is neither a go.Set nor a go.Part.");
      }
    });



    // Función para actualizar localStorage
    function updateLocalStorage(updatedNode) {
      let nodes = JSON.parse(localStorage.getItem('nodos')) || [];
      const index = nodes.findIndex(node => node.key === updatedNode.key);

      if (index !== -1) {
        nodes[index] = updatedNode;
      }
      localStorage.setItem('nodos', JSON.stringify(nodes));
    }
    socket.on('updateNodePosition', (data) => {
      const updatedNode = myDiagram.findNodeForKey(data.key);
      if (updatedNode) {
        updatedNode.location = go.Point.parse(data.loc);
      }
    });




    // Función para manejar los comandos del menú contextual
    function cmCommand(e, obj) {
      const node = obj.part.adornedPart; 
      const buttontext = obj.elt(1);
      if (permiso) {
        if (buttontext.text == 'Atributos') {
          setSelectedNode(node.data);
          setIsModalOpen(true);
        }
        if (buttontext.text == 'eliminarNodo') {
          eliminarNodo(node.data);
        }
        if (buttontext.text == 'Metodos') {
          setSelectedNode(node.data);
          setIsMethodModalOpen(true);
        }
      }

    }


// Función para eliminar el nodo y sus relaciones (links)
const eliminarNodo = (nodeData) => {
  const nodeKey = nodeData.key;
  myDiagram.startTransaction('deleteNode');
  myDiagram.model.removeNodeData(nodeData);

  let nodos = localStorage.getItem('nodos');
  let links = localStorage.getItem('links');

  nodos = nodos ? JSON.parse(nodos) : [];
  links = links ? JSON.parse(links) : [];

  const updatedNodos = nodos.filter((nodo) => nodo.key !== nodeKey);
  const updatedLinks = links.filter((link) => {
    return link.from !== nodeKey && link.to !== nodeKey;
  });

    var linksToRemove = myDiagram.model.linkDataArray.filter(link => 
      link.from === nodeData.key || link.to === nodeData.key
    );
    linksToRemove.forEach(link => myDiagram.model.removeLinkData(link));

  myDiagram.commitTransaction('deleteNode');
  localStorage.setItem('nodos', JSON.stringify(updatedNodos));
  localStorage.setItem('links', JSON.stringify(updatedLinks));
  socket.emit('nodeDeleted',nodeData);
  
};


// Escuchar el evento de eliminación de nodo por otros usuarios
socket.on('updateNodeDeleted', (deletedNode) => {
  myDiagram.startTransaction("remove node");
  myDiagram.model.removeNodeData(deletedNode);
  var linksToRemove = myDiagram.model.linkDataArray.filter(link => 
    link.from === deletedNode.key || link.to === deletedNode.key
  );
  linksToRemove.forEach(link => myDiagram.model.removeLinkData(link));
  var nodesToRemove = myDiagram.model.nodeDataArray.filter(node => 
    node.key === deletedNode.key
  );
  nodesToRemove.forEach(node => myDiagram.model.removeNodeData(node));
  myDiagram.commitTransaction("remove node");

  const nodesData = myDiagram.model.nodeDataArray;
  const linksData = myDiagram.model.linkDataArray;
  
  localStorage.setItem('nodos', JSON.stringify(nodesData));
  localStorage.setItem('links', JSON.stringify(linksData));
});




    // Definir el menú contextual para los enlaces
    const linkContextMenu = $(
      "ContextMenu",
      $("ContextMenuButton",
        $(go.TextBlock, "Eliminar enlace"),
        {
          click: (e, obj) => {
            const link = obj.part.adornedPart;
            if (permiso) {
              eliminarLink(link.data);
            }
          }
        }
      )
    );

    
    verificar(ID_proyecto,ID_usuario);
    
    const color='#505050';
    const background="orange";
    
    //plantilla del nodo principal
    myDiagram.nodeTemplate = $(
      go.Node,
      "Auto",
      {
        // Permitir la salida desde cualquier lado del nodo , toSpot: go.Spot.AllSides 
        fromSpot: go.Spot.AllSides,
        toSpot: go.Spot.AllSides  ,
      
        locationObjectName: "SHAPE",
        resizable: true,
        resizeObjectName: "SHAPE",
        selectionAdorned: true,
        mouseDragEnter: (e, node) => { node.isSelected = true; },
        mouseDragLeave: (e, node) => { node.isSelected = false; },
        contextMenu:
          go.GraphObject.build("ContextMenu",
            { type: go.Panel.Spot })
            .add(
              new go.Placeholder({ padding: 5 }),
              go.GraphObject.build("ContextMenuButton",
                { alignment: go.Spot.Top, alignmentFocus: go.Spot.Bottom, click: cmCommand })
                .add(new go.TextBlock("Atributos")),
              go.GraphObject.build("ContextMenuButton",
                { alignment: go.Spot.Right, alignmentFocus: go.Spot.Left, click: cmCommand })
                .add(new go.TextBlock("Metodos")),
              go.GraphObject.build("ContextMenuButton",
                { alignment: go.Spot.Bottom, alignmentFocus: go.Spot.Top, click: cmCommand })
                .add(new go.TextBlock("eliminarNodo")),
              go.GraphObject.build("ContextMenuButton",
                { alignment: go.Spot.Left, alignmentFocus: go.Spot.Right, click: cmCommand })
                .add(new go.TextBlock(""))
            )
      },
      new go.Binding("location", "loc", go.Point.parse).makeTwoWay(go.Point.stringify),
      new go.Shape("Rectangle", {
        name: "SHAPE",
        fill: background,
        portId: "12",
        fromLinkable: true,
        toLinkable: true,
        cursor: "pointer",
        shadowBlur: 40,
        shadowOffset: new go.Point(15, 15),
        shadowColor: "black",
        stroke: null,
        figure: "RoundedRectangle",
        parameter1: 4
      }),
      
      $(
        // panel del titulo del nodo
        go.Panel, "Vertical",{alignment: go.Spot.Top,alignmentFocus: go.Spot.Top},
        $(go.TextBlock,{margin: new go.Margin(5, 0, 5, 0),font: "bold 12pt sans-serif",editable: true,stroke:'black'},new go.Binding("text", "text").makeTwoWay()),
        $(go.Shape, "LineH", {stroke: color,strokeWidth: 2,height: 1,stretch: go.GraphObject.Horizontal}),
    
        // Panel para atributos
        $(go.Panel, "Vertical",{ margin: 5 },new go.Binding("itemArray", "attributes"),{itemTemplate: $(go.Panel, "Horizontal",{alignment: go.Spot.Left},
        $(go.TextBlock,{font: "10pt sans-serif",stroke:color,editable: true,textAlign: "left"},new go.Binding("text", "", attr => attr).makeTwoWay()))}),

        //linea separadoria
        $(go.Shape, "LineH", {stroke:color,strokeWidth: 2,height: 1,stretch: go.GraphObject.Horizontal}),
    
        // Panel para métodos
        $(go.Panel, "Vertical",{ margin: 5 },new go.Binding("itemArray", "methods"),{itemTemplate: $(go.Panel, "Horizontal",
        $(go.TextBlock,{font: "10pt sans-serif",stroke:'blue',editable: true},new go.Binding("text", "", method => method).makeTwoWay()))})
      )
    );
    
    // plantilla de los tipos de enlace
    myDiagram.linkTemplate = $(
      go.Link,
      {
        reshapable: true,
        resegmentable: true,
        routing: go.Routing.AvoidsNodes,
        corner: 3,
        curve: go.Curve.JumpOver,
        relinkableFrom: true,
        relinkableTo: true,
        adjusting: go.Link.End,
        contextMenu: linkContextMenu
      },
      $(go.Shape, 
        { stroke: "#555", strokeWidth: 2 },
        new go.Binding("strokeDashArray", "relationshipType", (type) => {
          if (type === "realization" || type === "dependency") 
            return [4, 4]; // Segmentos para realización y dependencia
            return null; // Sin segmentar para otros tipos
        })
      ),
      $(go.Shape,
        { toArrow: "", fill: "#555", scale: 2 },
        new go.Binding("toArrow", "relationshipType", (type) => {
          switch (type) {
            case "composition": return "Diamond"; 
            case "aggregation": return "Diamond";
            case "generalization": return "Triangle";
            case "association": return "";
            case "realization": return "Triangle";
            case "dependency": return "OpenTriangle";
            case "association_class": return "";
            default: return "";
          }
        }),
        new go.Binding("fill", "relationshipType", (type) => {
          if (type === "aggregation") return "white";
          if (type === "composition") return "black";
          return "white";
        }),
        new go.Binding("scale", "relationshipType", (type) => {
          switch (type) {
            case "composition": return 2;
            case "aggregation": return 2;
            case "generalization": return 1.5;
            case "association": return 1;
            case "realization": return 1.5;
            case "dependency": return 1.8;
            case "association_class": return 1;
            default: return 2;
          }
        })
      ),
      
      // Etiqueta en el inicio de la línea
      $(go.TextBlock,{segmentIndex: 0,segmentOffset: new go.Point(18, -10),font: "bold 12px sans-serif",stroke: "#555",background: "#fff",editable: true,isMultiline: false,},
        new go.Binding("visible", "relationshipType", (type) => type === "association"),
        new go.Binding("text", "startLabel").makeTwoWay()
      ),
      
      // Etiqueta en el final de la línea
      $(go.TextBlock,{segmentIndex: -1,segmentOffset: new go.Point(-15, -10),font: "bold 12px sans-serif",stroke: "#555",background: "#fff",editable: true,isMultiline: false,},
        new go.Binding("visible", "relationshipType", (type) => type === "association"),
        new go.Binding("text", "endLabel").makeTwoWay()
      ),
      
      // Etiqueta en el centro de la línea
      $(go.TextBlock,{font: "bold 12px sans-serif",stroke: "#555",background: "#fff",editable: true,isMultiline: false,textAlign: "center"},
        new go.Binding("visible", "relationshipType", (type) => type === "association"),
        new go.Binding("text", "centerLabel").makeTwoWay()
      )
    );

    // Plantilla para nodo punto intermedio
        myDiagram.nodeTemplateMap.add('punto_intermedio',
        new go.Node({selectable: false,avoidable: false,ayerName: 'Foreground'})
        .add(new go.Shape('Ellipse', {width: 5,height: 5,stroke: null,portId: '',fromLinkable: true,toLinkable: true,cursor: 'pointer'}))
      );
    
    // Establecer el enlace temporal con estilo de línea punteada roja
    myDiagram.toolManager.linkingTool.temporaryLink =
      new go.Link({ layerName: "Tool" })
      .add(new go.Shape({ stroke: "red", strokeWidth: 2, strokeDashArray: [4, 2] }));

        



    // Plantilla para enlace segmentado
    myDiagram.linkTemplateMap.add('SegmentedLine',
      new go.Link({ relinkableFrom: true, relinkableTo: true })
        .add(
          new go.Shape({ stroke: 'black', strokeWidth: 2, strokeDashArray: [4, 4] }), // Línea segmentada
          new go.Shape({ fill: 'black', stroke: null, toArrow: '' }) // Flecha al final
        )
    );
   
    // Manejar el evento de soltar (drop) para agregar nuevos nodos
    const handleDrop = (e) => {
      const point = myDiagram.transformViewToDoc(new go.Point(e.clientX, e.clientY));

      const newNodeData = {
        key: Math.random(),
        text: e.dataTransfer.getData("text"),
        loc: go.Point.stringify(point),
        attributes: [],
        proyecto_id:ID_proyecto,
        methods: ["newMethod(): returnType"],
        typeclass: "Class"
      };

      myDiagram.model.addNodeData(newNodeData);
      let nodos = localStorage.getItem('nodos');
      nodos = nodos ? JSON.parse(nodos) : [];
      nodos.push(newNodeData);
      socket.emit('nodeCreated', newNodeData);
      localStorage.setItem('nodos', JSON.stringify(nodos));
    }; 


   // Escuchar el evento de nodo creado por otros usuarios
      socket.on('updateNodeCreated', (newNode) => {
        if (ID_proyecto === newNode.proyecto_id) {
        myDiagram.model.addNodeData(newNode);
        const nodesData = myDiagram.model.nodeDataArray;
        localStorage.setItem('nodos', JSON.stringify(nodesData));
       }
      });


    // Escuchar el evento de enlace creado (linkDrawn) en el diagrama
     myDiagram.addDiagramListener("LinkDrawn", async(e) => {
      const { value: type } = await Swal.fire({
        title: "Select field validation",
        input: "select",
        inputOptions: {
          relaciones: {
            composition: "composition",
            aggregation: "aggregation",
            association: "association",
            generalization: "generalization",
            realization:'realization',
            dependency:'dependency',
            association_class:"association_class"
          }
        },
        inputPlaceholder: "Seleccione una Relacion",
        showCancelButton: true,

      });
      const link = e.subject;
      const fromNode = link.fromNode.data.key;
      const toNode = link.toNode.data.key;
      const diagram = link.diagram;
      const fromNode1 = diagram.findNodeForKey(link.data.from); // Nodo origen
      const toNode1 = diagram.findNodeForKey(link.data.to); // Nodo destino
      const fromNodeLoc = fromNode1.data.loc; // Ubicación del nodo origen
      const toNodeLoc = toNode1.data.loc; // Ubicación del nodo destino
      const [toNodeX, toNodeY] = toNodeLoc.split(' ').map(Number); // Convertir a número
      const adjustedY = toNodeY + 100;
      const adjustedX = toNodeX + -230;
      const newNodeLoc = `${adjustedX} ${adjustedY}`;

      // Validate the relationship type
      const validTypes = ["composition", "aggregation", "association", "generalization", "association_class","realization","dependency"];
      const relationshipType = validTypes.includes(type) ? type : "association";

      let startLabel, endLabel, centerLabel, associationClass;
      if (relationshipType === "composition") {
        startLabel = "1";
        endLabel = "1..*";
        centerLabel = "composición";
      } else if (relationshipType === "aggregation") {
        startLabel = "1";
        endLabel = "1..*";
        centerLabel = "agregación";
      } else if (relationshipType === "generalization") {
        startLabel = "1";
        endLabel = "1";
        centerLabel = "generalización";
      } else if (relationshipType === "realization") {
        startLabel = "1";
        endLabel = "1..*";
        centerLabel = "realización";
      } else if (relationshipType === "dependency") {
        startLabel = "1";
        endLabel = "1";
        centerLabel = "dependencia";
      } else if (relationshipType === "association_class") {
        startLabel = "";
        endLabel = "";
        centerLabel = "";
        associationClass = prompt("Ingrese el nombre de la clase intermedia:", "");
      } else if (relationshipType === "association") {
        startLabel = '1';
        endLabel = '1';
        centerLabel = 'nombre relacion';
      } else {
        startLabel = "1";
        endLabel = "1";
        centerLabel = "no asociacion";
      }
      
      
      const Key_punto_intermedio= Number( Math.random());
      if (relationshipType === "association_class") {
        const newAssociationClassNode = {
          key:Key_punto_intermedio, 
          text:'',
          loc:'',
          attributes: [],
          proyecto_id: ID_proyecto,
          methods: [""],
          typeclass: "Class_punto_intermedio",
          category: "punto_intermedio"
        };

        myDiagram.model.addNodeData(newAssociationClassNode);
        let existingNodes = JSON.parse(localStorage.getItem('nodos')) || [];
        existingNodes.push(newAssociationClassNode);
        socket.emit('nodeCreated', newAssociationClassNode);
        localStorage.setItem('nodos', JSON.stringify(existingNodes))
        
      }


      // Update the link data in the model
      myDiagram.model.startTransaction("update link");
      myDiagram.model.setDataProperty(link.data, "relationshipType", relationshipType);
      myDiagram.model.setDataProperty(link.data, "startLabel", startLabel);
      myDiagram.model.setDataProperty(link.data, "endLabel", endLabel);
      myDiagram.model.setDataProperty(link.data, "centerLabel", centerLabel);
      myDiagram.model.setDataProperty(link.data, "labelKeys", [Key_punto_intermedio]);
    
      const newLinkData = {
        from: fromNode,
        to: toNode,
        startLabel,
        endLabel,
        centerLabel,
        proyecto_id: parseInt(ID_proyecto),
        relationshipType,
        labelKeys:[Key_punto_intermedio]
      };
          const storedLinks = localStorage.getItem('links');
          const linkDataArray = storedLinks ? JSON.parse(storedLinks) : [];
          linkDataArray.push(newLinkData);
          localStorage.setItem('links', JSON.stringify(linkDataArray));
          console.log(newLinkData);
          socket.emit('LinkCreated', newLinkData);
      
      if(relationshipType === "association_class"){
        const keyNodeasociation =  Math.random();
        const newNodeData = {
          key:keyNodeasociation, 
          text: associationClass || "AssociationClass",
          loc: newNodeLoc,
          attributes: [],
          proyecto_id:ID_proyecto,
          methods: ["newMethod(): returnType"],
          padres:[fromNode,toNode],
          typeclass: "association_class"
        };
    
        myDiagram.model.addNodeData(newNodeData);
        let existingNodes = JSON.parse(localStorage.getItem('nodos')) || [];
        existingNodes.push(newNodeData);
        socket.emit('nodeCreated', newNodeData);
        localStorage.setItem('nodos', JSON.stringify(existingNodes))
        const newLinkData = {
          from:Key_punto_intermedio,
          to:keyNodeasociation,
          startLabel,
          endLabel,
          centerLabel,
          proyecto_id: parseInt(ID_proyecto),
          relationshipType:'sementacion',
          category:'SegmentedLine'
        };

        myDiagram.model.addLinkData(newLinkData);
        const storedLinks = localStorage.getItem('links');
        const linkDataArray = storedLinks ? JSON.parse(storedLinks) : [];
        linkDataArray.push(newLinkData);
        localStorage.setItem('links', JSON.stringify(linkDataArray));
        socket.emit('LinkCreated', newLinkData);
      }
    });


    // Actualización del socket para los demás clientes cuando se crea un nuevo enlace
    socket.on('updateLinkCreated', (newLink) => {
        myDiagram.model.addLinkData(newLink);
        const linksData = myDiagram.model.linkDataArray;
        localStorage.setItem('links', JSON.stringify(linksData));
    });



    // Función para eliminar un enlace del diagrama y localStorage
    const eliminarLink = (linkData) => {
        myDiagram.startTransaction('deleteLink');
        myDiagram.model.removeLinkData(linkData);
        myDiagram.commitTransaction('deleteLink');
        let storedLinks = localStorage.getItem('links');
        storedLinks = storedLinks ? JSON.parse(storedLinks) : [];
        const updatedLinks = storedLinks.filter((link) => {
        return link.from !== linkData.from || link.to !== linkData.to;
        });
        localStorage.setItem('links', JSON.stringify(updatedLinks));
        socket.emit('LinkDeleted', linkData);
    };

    // Escuchar el evento de eliminación de enlace por otros usuarios
    socket.on('updateLinkDeleted', (deletedLink) => {
        const link = myDiagram.findLinkForData(
        myDiagram.model.linkDataArray.find(l => l.from === deletedLink.from && l.to === deletedLink.to)
        );
        if (link) {
         myDiagram.model.startTransaction('remove link');
         myDiagram.model.removeLinkData(link.data);
         myDiagram.model.commitTransaction('remove link');
         const updatedLinks = myDiagram.model.linkDataArray;
         localStorage.setItem('links', JSON.stringify(updatedLinks));
        } else {
         console.error('No se encontró el enlace con los nodos:', deletedLink.from, deletedLink.to);
        }
    });


    // Escuchar el evento de edición de texto para los nodos y enlaces
    myDiagram.addDiagramListener("TextEdited", (e) => {
        const editedTextBlock = e.subject;
        const part = editedTextBlock.part;
      if (part instanceof go.Node) {
        const nodeData = part.data;
        const storedNodes = localStorage.getItem('nodos');
        if (storedNodes) {
          const nodeDataArray = JSON.parse(storedNodes);
          const nodeToUpdate = nodeDataArray.find(n => n.key === nodeData.key);
          if (nodeToUpdate) {
            nodeToUpdate.text = nodeData.text;
            nodeToUpdate.attributes = nodeData.attributes;
            nodeToUpdate.methods = nodeData.methods
            socket.emit('nodeRenamed', nodeToUpdate);
            localStorage.setItem('nodos', JSON.stringify(nodeDataArray));
          }
        }
      }
      if (part instanceof go.Link) {
        const linkData = part.data;
        const startLabel = linkData.startLabel || '';
        const endLabel = linkData.endLabel || '';
        const centerLabel = linkData.centerLabel || '';
        const storedLinks = localStorage.getItem('links');
        if (storedLinks) {
          const linkDataArray = JSON.parse(storedLinks);
          const fromNode = part.fromNode.data.key;
          const toNode = part.toNode.data.key;
          const linkToUpdate = linkDataArray.find(l => l.from === fromNode && l.to === toNode);
          if (linkToUpdate) {
            linkToUpdate.startLabel = startLabel;
            linkToUpdate.endLabel = endLabel;
            linkToUpdate.centerLabel = centerLabel;
            socket.emit('linkRenamed', linkToUpdate);
            localStorage.setItem('links', JSON.stringify(linkDataArray));
          }
        }
      }
    });
    

    // Escuchar el evento de actualización de nombre de enlace por otros usuarios
    socket.on('updatelinkName', (updatedLink) => {
      myDiagram.startTransaction("update link labels");
      let linkData = myDiagram.model.linkDataArray.find(l => l.from === updatedLink.from && l.to === updatedLink.to);
      if (linkData) {
        myDiagram.model.setDataProperty(linkData, 'startLabel', updatedLink.startLabel);
        myDiagram.model.setDataProperty(linkData, 'endLabel', updatedLink.endLabel);
        myDiagram.model.setDataProperty(linkData, 'centerLabel', updatedLink.centerLabel);
      }
      myDiagram.commitTransaction("update link labels");
      const linksData = myDiagram.model.linkDataArray;
      localStorage.setItem('links', JSON.stringify(linksData));
      // Forzar una actualización completa del diagrama
      myDiagram.updateAllTargetBindings();
    });
    
    
    // Escuchar el evento de actualización de nombre de nodo por otros usuarios
    socket.on('updateNodeName', (data) => {
      const updatedNode = myDiagram.findNodeForKey(data.key);
      if (updatedNode) {
        myDiagram.model.startTransaction('update node');
        myDiagram.model.setDataProperty(updatedNode.data, 'text', data.text);
        myDiagram.model.setDataProperty(updatedNode.data, 'loc', data.loc);
        myDiagram.model.setDataProperty(updatedNode.data, 'attributes', data.attributes);
        myDiagram.model.setDataProperty(updatedNode.data, 'methods', data.methods);
        myDiagram.model.commitTransaction('update node');
        const updatedNodes = myDiagram.model.nodeDataArray;
        localStorage.setItem('nodos', JSON.stringify(updatedNodes));
      } else {
        console.error('No se encontró el nodo con la clave:', data.key);
      }
    });


    // Cargar nodos desde localStorage al iniciar el diagrama
    const nodos = localStorage.getItem('nodos');
    if (nodos) {
      const parsedNodos = JSON.parse(nodos);
      myDiagram.model = new go.GraphLinksModel({
        linkLabelKeysProperty: "labelKeys",
        nodeDataArray:parsedNodos,
      });
    } else {
      console.log('No hay nodos en el localStorage');
    }
    
    // Cargar enlaces desde localStorage al iniciar el diagrama
    const links = localStorage.getItem('links');
    if (links) {
      const parsedLinks = JSON.parse(links);
      myDiagram.model.linkDataArray = parsedLinks;
    } else {
      console.log('no hay links');
    }


    diagramRef.current.addEventListener("drop", handleDrop);
    diagramRef.current.addEventListener("dragover", (e) => e.preventDefault());


   return () => {
      if (myDiagram) {
        myDiagram.div = null;
      }
      if (diagramRef.current) {
        diagramRef.current.removeEventListener("drop", handleDrop);
      }
     socket.off('updateNodePosition'); 
     socket.off('updateNodeName'); 
     socket.off('clientsInBoard');
    };

  
    
  }, [permiso]);

  const handleDragStart = (e, text) => {
    e.dataTransfer.setData("text", text);
  };



  const accessModifiers = {
    public: '+',
    private: '-',
    protected: '#'
  };

  // Función para agregar un nuevo atributo al nodo seleccionado
  const addAttribute = () => {
    if (!selectedNode || !attributeName) return;
    const accessSymbol = accessModifiers[attributeAccess];
    const updatedNode = {
      ...selectedNode,
      attributes: [
        ...selectedNode.attributes,
        `${accessSymbol} ${attributeName}:${attributeType}`
      ]
    };
    const diagram = go.Diagram.fromDiv(diagramRef.current);
    diagram.model.commit((model) => {
      const nodeData = model.findNodeDataForKey(selectedNode.key);
      if (nodeData) {
        model.setDataProperty(nodeData, "attributes", updatedNode.attributes);
        socket.emit('nodeRenamed', updatedNode);
        const storedNodes = JSON.parse(localStorage.getItem('nodos')) || [];
        const updatedNodes = storedNodes.map(n => n.key === nodeData.key ? { ...n, attributes: updatedNode.attributes } : n);
        localStorage.setItem('nodos', JSON.stringify(updatedNodes));
      }
    }, "add attribute");
    setAttributeName('');
    setAttributeAccess('public');
  };

  // Estados y funciones para el modal de métodos
  const renderModal = () => (
    <div style={{ display: isModalOpen ? 'block' : 'none', backgroundColor: 'white', padding: '20px', borderRadius: '5px', zIndex: '3', width: '15%', border: 'solid 1px #D0D0D0' }}>
      <h3>Agregar Atributo</h3>
      <input style={{ width: '93%', height: '30px', borderRadius: '5px', border: 'none', outline: 'none', paddingLeft: '5px', paddingRight: '5px', background: '#F0F0F0' }}
        type="text"
        placeholder="Nombre del Atributo"
        value={attributeName}
        onChange={(e) => setAttributeName(e.target.value)}
      />
      <div style={{ width: '100%', marginTop: '10px' }}>
        <label style={{ width: '100%' }} htmlFor="">Seleccione tipo</label>
      </div>
      <select style={{ width: '80%', height: '30px', borderRadius: '5px', border: 'none', outline: 'none', background: '#F0F0F0' }} value={attributeType} onChange={(e) => setAttributeType(e.target.value)}>
        <option value="int">int</option>
        <option value="char">char</option>
        <option value="boolean">boolean</option>
        <option value="date">date</option>
      </select>
      <div style={{ width: '100%', marginTop: '10px' }}>
        <label style={{ width: '100%' }} htmlFor="">Tipo de Acceso</label>
      </div>
      <select style={{ width: '80%', height: '30px', borderRadius: '5px', border: 'none', outline: 'none', background: '#F0F0F0' }} value={attributeAccess} onChange={(e) => setAttributeAccess(e.target.value)}>
        <option value="public">public</option>
        <option value="private">private</option>
        <option value="protected">protected</option>
      </select>
      <button style={{ width: '80px', height: '30px', marginTop: '10px', border: 'none', borderRadius: '5px' }} onClick={addAttribute}>Agregar</button>
      <button style={{ width: '80px', height: '30px', marginTop: '10px', border: 'none', borderRadius: '5px', marginLeft: '38px' }} onClick={() => setIsModalOpen(false)}>Salir</button>
    </div>
  );

  // Estados y funciones para el modal de métodos
  const renderMethodModal = () => (
    <div
      style={{
        display: isMethodModalOpen ? 'block' : 'none',
        backgroundColor: 'white',
        padding: '20px',
        borderRadius: '5px',
        zIndex: '3',
        width: '15%',
        border: 'solid 1px #D0D0D0'
      }}
    >
      <h3>Agregar Método</h3>
      <input
        style={{
          width: '93%',
          height: '30px',
          borderRadius: '5px',
          border: 'none',
          outline: 'none',
          paddingLeft: '5px',
          paddingRight: '5px',
          background: '#F0F0F0'
        }}
        type="text"
        placeholder="Nombre del Método"
        value={methodName}
        onChange={(e) => setMethodName(e.target.value)}
      />
      
      <div style={{ width: '100%', marginTop: '10px' }}>
        <label style={{ width: '100%' }}>Seleccione Tipo de Retorno</label>
        <select
          style={{
            width: '80%',
            height: '30px',
            borderRadius: '5px',
            border: 'none',
            outline: 'none',
            background: '#F0F0F0'
          }}
          value={returnType}
          onChange={(e) => setReturnType(e.target.value)}
        >
          <option value="void">void</option>
          <option value="string">string</option>
          <option value="int">int</option>
          <option value="boolean">boolean</option>
        </select>
      </div>
      
      <button
        style={{
          width: '80px',
          height: '30px',
          marginTop: '10px',
          border: 'none',
          borderRadius: '5px'
        }}
        onClick={addMethod}
      >
        Agregar
      </button>
      
      <button
        style={{
          width: '80px',
          height: '30px',
          marginTop: '10px',
          border: 'none',
          borderRadius: '5px',
          marginLeft: '38px'
        }}
        onClick={() => setIsMethodModalOpen(false)}
      >
        Salir
      </button>
    </div>
  );
  
  // Función para agregar método
  const addMethod = () => {
    if (!selectedNode || !methodName) return;
    const newMethod = `${methodName}(): ${returnType}`;
    const updatedNode = {
      ...selectedNode,
      methods: [...selectedNode.methods, newMethod]
    };
    const diagram = go.Diagram.fromDiv(diagramRef.current);
    diagram.model.commit((model) => {
      const nodeData = model.findNodeDataForKey(selectedNode.key);
      if (nodeData) {
        model.setDataProperty(nodeData, "methods", updatedNode.methods);
        socket.emit('nodeRenamed', updatedNode);
        const storedNodes = JSON.parse(localStorage.getItem('nodos')) || [];
        const updatedNodes = storedNodes.map(n => n.key === nodeData.key ? { ...n, methods: updatedNode.methods } : n);
        localStorage.setItem('nodos', JSON.stringify(updatedNodes));
      }
    }, "add method");
    setMethodName('');
    setReturnType('void');
  };
  
  // función para salir del proyecto
  function proyectos(){
    localStorage.removeItem('nodos');
    localStorage.removeItem('links');
     socket.emit('leaveBoard', { boardId: ID_proyecto, userId: ID_usuario });
     socket.on('leftBoard', () => {
       console.log('Cliente se ha desconectado correctamente del board');
       
     });
       const rutaBase = location.pathname.split('/').slice(0, 2).join('/');
       navigate(rutaBase);
  }

  // función para compartir el proyecto
  const compartirproyecto = async () => {
    const urlCompleta = window.location.href;
    const { value: permiso_enlace } = await Swal.fire({
      title: "Select field validation",
      input: "select",
      inputOptions: {
        relaciones: {
          lectura: "lectura",
          escritura: "escritura",
          ninguno: "aular enlace"
        }
      },
      inputPlaceholder: "Seleccione un Permiso del enlace",
      showCancelButton: true,
      html: `
        <div>
          <p><strong>URL completa:</strong></p>
          <p id="url-text">${urlCompleta}</p>
          <button id="copy-button">Copiar URL</button>
        </div>
      `,
      didOpen: () => {
        const copyButton = document.getElementById('copy-button');
        copyButton.addEventListener('click', () => {
          navigator.clipboard.writeText(urlCompleta);
        });
      }
    });
    const response = await actualizarProyecto(ID_proyecto,{permisosenlace:permiso_enlace});
    console.log(response);
    Swal.fire('Enlace publico!', 'El enlace a sido creado exitosamente', 'success');
  };

  // función para generar proyecto en spring boot
  async function generarproyectosprintboot() {
    try {
      const { value: nombre } = await Swal.fire({
        title: "Nombre del proyecto Spring Boot",
        input: "text",
        inputLabel: "Nombre de tu proyecto",
        inputPlaceholder: "Nombre",
        confirmButtonText: 'Aceptar',
        confirmButtonColor: 'black'
      });
  
      if (!nombre) {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'El nombre del proyecto es obligatorio',
        });
        return;
      }
      const projectName = nombre;
      const nodes = await obternerNodos(ID_proyecto);
      const links = await obtenerLinks(ID_proyecto);
      const response = await generarProyectoSprintBoot({
        projectName,
        nodes: nodes.data,
        links: links.data
      });
      const Toast = Swal.mixin({
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
        didOpen: (toast) => {
          toast.onmouseenter = Swal.stopTimer;
          toast.onmouseleave = Swal.resumeTimer;
        }
      });
  
      Toast.fire({
        icon: "success",
        title: "Creación del proyecto",
        text: 'El proyecto en Spring Boot fue creado correctamente',
        width: '30%'
      });
  
    } catch (error) {
      console.error("Error creando el proyecto:", error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Ocurrió un error durante la creación del proyecto.',
      });
    }
  }

  // Función para descargar el diagrama como SVG
  const downloadSVG = () => {
    const diagram = go.Diagram.fromDiv(diagramRef.current);
    const svg = diagram.makeSvg({ scale: 1, background: 'white' });
    const svgString = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([svgString], { type: 'image/svg+xml' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.style.display = 'none';
    a.href = url;
    a.download = 'mySVGFile.svg';
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };
  
  // Función para descargar el diagrama como JPG
  const downloadJPG = async () => {
    const diagram = go.Diagram.fromDiv(diagramRef.current);
    const svg = diagram.makeSvg({ scale: 1, background: 'white' });
    const svgString = new XMLSerializer().serializeToString(svg);
    const img = new Image();
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);

    const { value: nombre } = await Swal.fire({
        title: "Titulo del diagrama",
        input: "text",
        inputLabel: "Nombre del diagrama de clases",
        inputPlaceholder: "Escrube un titulo",
        confirmButtonText: 'Aceptar',
        confirmButtonColor: 'black'
      });
  
    img.onload = () => {
      const titleHeight = 50;
      const margin = 40;
      const borderThickness = 2;
      const padding = 10;
      const canvas = document.createElement('canvas');
      canvas.width = img.width + margin * 2 + borderThickness * 2;
      canvas.height = img.height + titleHeight + padding + margin * 2 + borderThickness * 2;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = 'black';
      ctx.font = 'bold 24px Arial';
      ctx.textAlign = 'center';

      ctx.fillText(
        nombre,
        canvas.width / 2,
        titleHeight
      );
      ctx.strokeStyle = 'black';
      ctx.lineWidth = borderThickness;
      ctx.strokeRect(
        margin / 2,
        titleHeight + margin / 2,
        canvas.width - margin,
        canvas.height - margin - titleHeight
      );
      ctx.drawImage(
        img, 
        margin + borderThickness, 
        titleHeight + padding + margin + borderThickness
      );
      const jpgUrl = canvas.toDataURL('image/jpeg', 1.0);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = jpgUrl;
      a.download = `${nombre}.jpg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };


const crearNodoDesdeAPI = (nodo) => {
  const diagram = go.Diagram.fromDiv(diagramRef.current);

  const newNodeData = {
    key: nodo.key || Math.random(),
    text: nodo.text || 'NewClass',
    loc: nodo.loc || go.Point.stringify(diagram.viewportBounds.center),
    attributes: nodo.attributes || [],
    methods: nodo.methods || ["newMethod(): returnType"],
    proyecto_id: ID_proyecto,
    typeclass: nodo.typeclass || "Class"
  };

  diagram.model.addNodeData(newNodeData);

  let nodos = JSON.parse(localStorage.getItem('nodos') || '[]');
  nodos.push(newNodeData);
  localStorage.setItem('nodos', JSON.stringify(nodos));

  socket.emit('nodeCreated', newNodeData);
};

// 👉 crear link pasando parámetros
const crearLinkDesdeAPI = (link) => {
  const diagram = go.Diagram.fromDiv(diagramRef.current);

  const newLinkData = {
    from: link.from,
        to: link.to,
        startLabel:link.startLabel,
        endLabel:link.endLabel,
        centerLabel:link.centerLabel,
        proyecto_id: parseInt(ID_proyecto),
        relationshipType:link.relationshipType || 'association',
        labelKeys:['']
   
  
  };

  diagram.model.addLinkData(newLinkData);

  let links = JSON.parse(localStorage.getItem('links') || '[]');
  links.push(newLinkData);
  localStorage.setItem('links', JSON.stringify(links));

  socket.emit('LinkCreated', newLinkData);
};

// 👉 procesar respuesta de la IA (nodos + links)
const procesarRespuestaIA = (jsonResponse) => {
  if (jsonResponse.nodos && Array.isArray(jsonResponse.nodos)) {
    jsonResponse.nodos.forEach((nodo) => crearNodoDesdeAPI(nodo));
  }

  if (jsonResponse.links && Array.isArray(jsonResponse.links)) {
    jsonResponse.links.forEach((link) => crearLinkDesdeAPI(link));
  }
};

// 👉 llamada a la API IA (puedes dispararla con un botón en el sidebar)
const generarDesdeIA = async (mensaje) => {
  if (!mensaje.trim()) return;
  try {
    setLoading(true);
    const result = await geminiIAfLUJO({ id: ID_proyecto, mensaje });
    const jsonResponse = result.data;
    procesarRespuestaIA(jsonResponse);
    console.log('Respuesta de la IA procesada:', jsonResponse);
  } catch (error) {
    console.error('Error con la IA:', error);
  } finally {
    setLoading(false);
  }
};
  return (
    <>  
      <div style={{ display: 'flex' ,background: 'white'}}>
      <SimpleBackdrop estado={cargando}/>
      <div style={{ width: '230px', padding: '10px', background: 'orange', border: 'solid 1px #D0D0D0' }}>
      <div className='titulo_sidebar_proyecto'>
          <h2><strong>titulo:</strong> {proyecto.nombre}</h2>
          <p><strong>Descripcion:</strong>{proyecto.descripcion}</p>
      </div>
        <div
          draggable
          onDragStart={(e) => handleDragStart(e, 'NewClass')}
          style={{ marginBottom: '10px', padding: '10px', background: '#ddd', cursor: 'grab' }}
        >
         Arrastrar Nueva Clase
        </div>
        <h2>Usuarios Conectados</h2>
      <ul style={{display:'flex',marginLeft:'10px'}}>
        {connectedClients.map(clientId => (
            
          <Avatar style={{marginLeft:'-10px'}} key={clientId} sx={{ bgcolor: deepOrange[500*clientId] }}>{clientId}</Avatar>
        ))}
      </ul>
      <h1 style={{fontSize:'15px',textAlign:'left'}}><strong>Permiso:</strong> {permiso===true?'escritura':'solo lectura'}</h1> 
        <ExportarXMI/>
        <ImportarXML/>
        <div className="exportarxmi">
        </div>
      <div style={{gap:'8px',display:'flex',flexDirection:'column',margin:'0px'}} className='exportarxmi'>
            <button style={{textAlign:'left',padding:'10px',fontWeight:'bold',margin:'0px'}} onClick={downloadSVG}>Download SVG</button>
            <button style={{textAlign:'left',padding:'10px',fontWeight:'bold',margin:'0px'}} onClick={downloadJPG}>Download JPG</button>
            <button style={{textAlign:'left',padding:'10px',fontWeight:'bold',margin:'0px'}} onClick={()=> proyectos()}>Ir a Proyectos</button>
            <button style={{textAlign:'left',padding:'10px',fontWeight:'bold',margin:'0px'}} onClick={()=> importacionxmi()}>ver importacion xmi</button>
            <button style={proyecto.usuario_id!=ID_usuario?{display:'none',textAlign:'left',padding:'10px',margin:'0px',fontWeight:'bold'}:{textAlign:'left',margin:'0px',padding:'10px',fontWeight:'bold'}} onClick={()=>compartirproyecto()}>compartir enlace</button>
            <button style={{textAlign:'left',padding:'10px',fontWeight:'bold',margin:'0px'}} onClick={()=>generarproyectosprintboot()} >Generar Proyecto Sprint boot</button>
            
        </div>
      </div>
      <div style={{ width: '86%', height: '92.4vh', border: '2px solid #AAAAAA', margin: 'auto',marginTop:'0px' ,display:'flex',flexDirection:'column'}}>
         <div ref={diagramRef} style={{ flexGrow: 1, border: '2px solid #AAAAAA' }}/>

           <textarea 
    style={permiso===false?{display:'none'}:{width: '78%', height: '70px', border: '2px solid #AAAAAA', outline:'none',padding:'10px',margin:'auto'}}
    value={input}
    onChange={(e) => setInput(e.target.value)}
    placeholder="Escribe tus requisitos..."
  />

  <button style={permiso===false?{display:'none'}:{width:'80%',height:'40px',margin:'auto',borderRadius:'10px',cursor:'pointer',border: '2px solid #AAAAAA'}} onClick={() => generarDesdeIA(input)} disabled={loading}>
  {loading ? 'Generando...' : 'Generar con IA'}
</button>

      </div>

      {renderModal()}
      {renderMethodModal()}
      
    </div>
    
    
    </>

  );
};

export default MyDiagram;
