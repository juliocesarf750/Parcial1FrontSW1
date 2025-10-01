import React, { useContext, useEffect, useState } from 'react';
import Swal from 'sweetalert2'
import { DiagramaContex } from '../context/diagrama.context';
import { useParams } from 'react-router-dom';
import { io } from 'socket.io-client';

//const socket = io('http://localhost:3000');
const socket = io('https://parcial1backsw1.onrender.com');
export const ImportarXML = () => {
    
   const {setJsonResult,diagramRef,jsonResult} = useContext(DiagramaContex);
   const [jsonclases,setjsonclases]=useState([]);
   const [jsonrelaciones,setjsonrelaciones]=useState([]);
   const params = useParams();
   const ID_proyecto = params.id_board;
   const ID_usuario = localStorage.getItem('id');
   const [connectedClients, setConnectedClients] = useState([]);

   
 



  useEffect(() => {
  /*if (!diagramRef.current) return;

  const myDiagram = go.Diagram.fromDiv(diagramRef.current);
  if (!myDiagram) return; // evita null

  socket.on('updateNodeCreated', (newNode) => {
    console.log('Nodo recibido por socket:', newNode);

    myDiagram.model.addNodeData(newNode);

    const nodesData = myDiagram.model.nodeDataArray; // ✅ aquí accedes al array
    console.log('Nodos actuales en el diagrama:', nodesData);

    localStorage.setItem('nodos', JSON.stringify(nodesData));
  });

  return () => socket.off('updateNodeCreated');*/
}, []);


   async function archivo (){
        const { value: file } = await Swal.fire({
            title: "archivo XML",
            input: "file",
            inputAttributes: {
              "accept": "XML",
              "aria-label": "cargar tu archivo"
            }
        });

        if (file) {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = async (e) => {
                    try {
                        const xmlContent = e.target.result;
                        const jsonData = await parseXMLtoJSON(xmlContent);
                        setJsonResult(jsonData);

                        Swal.fire({
                            title: "tu archivo fue cargado",
                            icon: "success",
                        });

                        resolve(jsonData);
                    } catch (err) {
                        reject(err);
                    }
                };
                reader.readAsText(file);
            });
        }
        return null;
    }

    const parseXMLtoJSON = async (xmlContent) => {
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(xmlContent, "text/xml");

        const idMap = new Map();

        // Parsear clases
        const classes = Array.from(xmlDoc.querySelectorAll('Table[name="t_object"] Row'))
            .filter(row => row.querySelector('Column[name="Object_Type"]')?.getAttribute('value') === "Class")
            .map(row => {
                const objectId = row.querySelector('Column[name="Object_ID"]')?.getAttribute('value');
                const randomId = Math.floor(Math.random() * 10000);
                idMap.set(objectId, randomId);

                // Coordenadas desde t_diagramobjects
                const diagramObj = xmlDoc.querySelector(`Table[name="t_diagramobjects"] Row Column[name="Object_ID"][value="${objectId}"]`);
                let loc = "-347.7 -151.7"; // default
                if (diagramObj) {
                    const row = diagramObj.closest("Row");
                    const left = row.querySelector('Column[name="RectLeft"]')?.getAttribute('value');
                    const top = row.querySelector('Column[name="RectTop"]')?.getAttribute('value');
                    if (left && top) {
                        loc = `${left} ${top}`;
                    }
                }

                return {
                    id: randomId,
                    nombre: row.querySelector('Column[name="Name"]')?.getAttribute('value'),
                    loc,
                    atributos: Array.from(xmlDoc.querySelectorAll(`Table[name="t_attribute"] Row`))
                        .filter(attrRow => attrRow.querySelector('Column[name="Object_ID"]')?.getAttribute('value') === objectId)
                        .map(attrRow => ({
                            nombre: attrRow.querySelector('Column[name="Name"]')?.getAttribute('value'),
                            tipo: attrRow.querySelector('Column[name="Type"]')?.getAttribute('value')
                        })),
                    metodos: Array.from(xmlDoc.querySelectorAll(`Table[name="t_operation"] Row`))
                        .filter(opRow => opRow.querySelector('Column[name="Object_ID"]')?.getAttribute('value') === objectId)
                        .map(opRow => ({
                            nombre: opRow.querySelector('Column[name="Name"]')?.getAttribute('value'),
                            parametros: Array.from(xmlDoc.querySelectorAll(`Table[name="t_operationparams"] Row`))
                                .filter(paramRow => paramRow.querySelector('Column[name="OperationID"]')?.getAttribute('value') === opRow.querySelector('Column[name="OperationID"]').getAttribute('value'))
                                .map(paramRow => ({
                                    nombre: paramRow.querySelector('Column[name="Name"]')?.getAttribute('value'),
                                    tipo: paramRow.querySelector('Column[name="Type"]')?.getAttribute('value')
                                })),
                            tipoRetorno: opRow.querySelector('Column[name="Type"]')?.getAttribute('value')
                        }))
                };
            });

        // Parsear relaciones
        const relationships = Array.from(xmlDoc.querySelectorAll('Table[name="t_connector"] Row'))
            .map(row => {
                const startObjectId = row.querySelector('Column[name="Start_Object_ID"]').getAttribute('value');
                const endObjectId = row.querySelector('Column[name="End_Object_ID"]').getAttribute('value');
                const nombreRelacion = row.querySelector('Column[name="Name"]')?.getAttribute('value') || "";

                return {
                    tipo: row.querySelector('Column[name="Connector_Type"]').getAttribute('value'),
                    nombre: nombreRelacion,
                    claseOrigen: {
                        id: idMap.get(startObjectId),
                        nombre: classes.find(c => c.id === idMap.get(startObjectId))?.nombre,
                        multiplicidad: row.querySelector('Column[name="SourceCard"]')?.getAttribute('value')
                    },
                    claseDestino: {
                        id: idMap.get(endObjectId),
                        nombre: classes.find(c => c.id === idMap.get(endObjectId))?.nombre,
                        multiplicidad: row.querySelector('Column[name="DestCard"]')?.getAttribute('value')
                    }
                };
            });

        return {
            clases: { clases: classes },
            relaciones: { relaciones: relationships }
        };
    };






// 👉 crea un nodo en el diagrama
const crearNodo = (datos) => {
  
 const myDiagram = go.Diagram.fromDiv(diagramRef.current);
  let atributos = [];
  if (datos.atributos?.length > 0) {
      atributos = datos.atributos.map(
      (atributo) => `${atributo.nombre}:${atributo.tipo}`
    );
  }

  const datosclase = {
    key: datos.id,
    text: datos.nombre,
    loc: datos.loc, // usamos las coordenadas reales
    attributes: atributos,
    methods: ["newMethod(): returnType"],
    typeclass: "Class",
    proyecto_id: parseInt(ID_proyecto),
    category: "",
    padres: []
  };
    
    myDiagram.model.addNodeData(datosclase);
    const storedNodos = localStorage.getItem('nodos');
    const nodos = storedNodos ? JSON.parse(storedNodos) : [];
    nodos.push(datosclase);
    socket.emit('nodeCreated', datosclase);
    localStorage.setItem('nodos', JSON.stringify(nodos));
    setjsonclases((prev) => [...prev, datosclase]);
};

// 👉 crea un link en el diagrama
const crearLink = (datos) => {
  
const myDiagram = go.Diagram.fromDiv(diagramRef.current);
  let tipoderelacion = "association";
  if (datos.tipo == "Generalization") tipoderelacion = "generalization";
  if (datos.tipo == "Aggregation") tipoderelacion = "aggregation";
  if (datos.tipo == "Dependency") tipoderelacion = "dependency";
  if (datos.tipo == "Realisation") tipoderelacion = "realization";

  const datosrelacion = {
    from: datos.claseOrigen.id,
    to: datos.claseDestino.id,
    startLabel: datos.claseOrigen.multiplicidad ?? "",
    endLabel: datos.claseDestino.multiplicidad ?? "",
    centerLabel: datos.nombre || "", // nombre real de la relación
    proyecto_id: parseInt(ID_proyecto),
    relationshipType: tipoderelacion,
    labelKeys: [0.2503131920829298],
    category: ""
  };

  //myDiagram.model.addLinkData(datosrelacion);
  const storedLinks = localStorage.getItem("links");
  const linkDataArray = storedLinks ? JSON.parse(storedLinks) : [];
  linkDataArray.push(datosrelacion);
  localStorage.setItem("links", JSON.stringify(linkDataArray));
  socket.emit("LinkCreated", datosrelacion);
  setjsonrelaciones((prev) => [...prev, datosrelacion]);
};

// 👉 procesa el JSON con clases y relaciones
async function importacionxmi(jsonData) {
  const clases = jsonData.clases.clases;
  const enlaces = jsonData.relaciones.relaciones;

  setjsonclases([]);

  // primero nodos
  clases.forEach((datos) => {
    crearNodo(datos);
    console.log("clase creada", datos);
  });

  // luego relaciones
  enlaces.forEach((datos) => {
    crearLink(datos);
    console.log("relacion creada forEach", datos);
  });

  console.log("json nuevo", jsonData);
}

// 👉 función principal para importar archivo
async function importar() {
  const jsonData = await archivo();
  console.log("jsonData", jsonData);
  if (jsonData) {
    await importacionxmi(jsonData);
  }
}


    return (
        <div style={{margin:'0px'}} className="exportarxmi">
            <button 
                style={{textAlign:'left',padding:'10px',marginTop:'8px',marginBottom:'8px',fontWeight:'bold'}} 
                onClick={()=>importar()}
            >
                Importa XML
            </button>
        </div>
    );
};
