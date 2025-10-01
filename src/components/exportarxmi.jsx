import { useState } from "react";

export const ExportarXMI = () => {
  const [xmiContent, setXmiContent] = useState('');

  const generateXMI = () => {
    const nodes = JSON.parse(localStorage.getItem('nodos') || '[]');
    const links = JSON.parse(localStorage.getItem('links') || '[]');
    
    let xmi = `<?xml version="1.0" encoding="UTF-8"?>
<xmi:XMI xmi:version="2.5" xmlns:xmi="http://www.omg.org/spec/XMI/2.5" xmlns:uml="http://www.omg.org/spec/UML/2.5">
  <uml:Model xmi:id="_root" name="RootModel">
    <packagedElement xmi:type="uml:Package" xmi:id="_package" name="Modelo">`;

    const processedAssociationClasses = new Set();

    nodes.forEach((node, index) => {
      if (node.typeclass === "Class") {
        xmi += `
        <packagedElement xmi:type="uml:Class" xmi:id="C${index + 1}" name="${node.text}">`;
  
        node.attributes.forEach((attr, attrIndex) => {
          // Extraer el modificador de visibilidad
          const visibility = attr.charAt(0); // Primer carácter
          const attrWithoutSymbol = attr.slice(2); // Eliminar el símbolo de visibilidad
          const [name, type] = attrWithoutSymbol.split(':'); // Separar nombre de tipo
        
          // Determinar visibilidad como "public", "private", "protected"
          let visibilityValue;
          switch (visibility) {
            case '+':
              visibilityValue = 'public';
              break;
            case '-':
              visibilityValue = 'private';
              break;
            case '#':
              visibilityValue = 'protected';
              break;
            default:
              visibilityValue = 'package'; // Asignar 'package' si no se reconoce el modificador
              break;
          }
        
          // Mapear tipos de datos a sus equivalentes UML
          let umlType;
          switch (type) {
            case 'int':
              umlType = 'Integer';
              break;
            case 'char':
              umlType = 'String';
              break;
            case 'boolean':
              umlType = 'Boolean';
              break;
            case 'date':
              umlType = 'Date';
              break;
            default:
              umlType = type; // Si no coincide, usar el tipo original
              break;
          }
        
          xmi += `
            <ownedAttribute xmi:id="P${index + 1}.${attrIndex + 1}" name="${name}" visibility="${visibilityValue}">
              <type xmi:type="uml:PrimitiveType" href="pathmap://UML_LIBRARIES/UMLPrimitiveTypes.library.uml#${umlType}"/>
            </ownedAttribute>`;
        });
  
        node.methods.forEach((method, methodIndex) => {
          xmi += `
          <ownedOperation xmi:id="O${index + 1}.${methodIndex + 1}" name="${method.split('(')[0]}">
            <ownedParameter xmi:id="R${index + 1}.${methodIndex + 1}" direction="return">
              <type xmi:type="uml:PrimitiveType" href="pathmap://UML_LIBRARIES/UMLPrimitiveTypes.library.uml#String"/>
            </ownedParameter>
          </ownedOperation>`;
        });
  
        xmi += `
        </packagedElement>`;
      }
    });

    links.forEach((link, index) => {
      const fromNodeIndex = nodes.findIndex(n => n.key === link.from) + 1;
      const toNodeIndex = nodes.findIndex(n => n.key === link.to) + 1;

      const lowerStart = link.startLabel.split('..')[0] || '1';
      const upperStart = link.startLabel.split('..')[1] || link.startLabel || '1';
      const lowerEnd = link.endLabel.split('..')[0] || '1';
      const upperEnd = link.endLabel.split('..')[1] || link.endLabel || '1';

      switch (link.relationshipType) {
        case "composition":
          xmi += `
      <packagedElement xmi:type="uml:Association" xmi:id="A${index + 1}" name="${link.centerLabel}">
        <memberEnd xmi:idref="A${index + 1}.1"/>
        <memberEnd xmi:idref="A${index + 1}.2"/>
        <ownedEnd xmi:id="A${index + 1}.1" name="${nodes[fromNodeIndex - 1].text.toLowerCase()}" type="C${fromNodeIndex}" association="A${index + 1}" aggregation="composite">
          <lowerValue xmi:type="uml:LiteralInteger" xmi:id="L${index + 1}.1" value="${lowerStart}"/>
          <upperValue xmi:type="uml:LiteralUnlimitedNatural" xmi:id="U${index + 1}.1" value="${upperStart}"/>
        </ownedEnd>
        <ownedEnd xmi:id="A${index + 1}.2" name="${nodes[toNodeIndex - 1].text.toLowerCase()}" type="C${toNodeIndex}" association="A${index + 1}">
          <lowerValue xmi:type="uml:LiteralInteger" xmi:id="L${index + 1}.2" value="${lowerEnd}"/>
          <upperValue xmi:type="uml:LiteralUnlimitedNatural" xmi:id="U${index + 1}.2" value="${upperEnd}"/>
        </ownedEnd>
      </packagedElement>`;
          break;

        case "generalization":
          const fromIndex = nodes.findIndex(n => n.key === link.from);
          const toIndex = nodes.findIndex(n => n.key === link.to);
          const fromClassName = nodes[fromIndex].text;
          const toClassName = nodes[toIndex].text;

          xmi += `
      <packagedElement xmi:type="uml:Generalization" xmi:id="G${index + 1}" general="C${toIndex + 1}">
        <specific xmi:idref="C${fromIndex + 1}"/>
      </packagedElement>`;
          break;

        case "association":
          xmi += `
      <packagedElement xmi:type="uml:Association" xmi:id="A${index + 1}" name="${link.centerLabel}">
        <memberEnd xmi:idref="A${index + 1}.1"/>
        <memberEnd xmi:idref="A${index + 1}.2"/>
        <ownedEnd xmi:id="A${index + 1}.1" name="${nodes[fromNodeIndex - 1].text.toLowerCase()}" type="C${fromNodeIndex}" association="A${index + 1}">
          <lowerValue xmi:type="uml:LiteralInteger" xmi:id="L${index + 1}.1" value="${lowerStart}"/>
          <upperValue xmi:type="uml:LiteralUnlimitedNatural" xmi:id="U${index + 1}.1" value="${upperStart}"/>
        </ownedEnd>
        <ownedEnd xmi:id="A${index + 1}.2" name="${nodes[toNodeIndex - 1].text.toLowerCase()}" type="C${toNodeIndex}" association="A${index + 1}">
          <lowerValue xmi:type="uml:LiteralInteger" xmi:id="L${index + 1}.2" value="${lowerEnd}"/>
          <upperValue xmi:type="uml:LiteralUnlimitedNatural" xmi:id="U${index + 1}.2" value="${upperEnd}"/>
        </ownedEnd>
      </packagedElement>`;
          break;

        case "realization":
          xmi += `
      <packagedElement xmi:type="uml:Realization" xmi:id="R${index + 1}">
        <supplier xmi:idref="C${toNodeIndex}"/>
        <client xmi:idref="C${fromNodeIndex}"/>
      </packagedElement>`;
          break;

        case "dependency":
          xmi += `
      <packagedElement xmi:type="uml:Dependency" xmi:id="D${index + 1}">
        <supplier xmi:idref="C${toNodeIndex}"/>
        <client xmi:idref="C${fromNodeIndex}"/>
      </packagedElement>`;
          break;

        case "aggregation":
          xmi += `
      <packagedElement xmi:type="uml:Association" xmi:id="A${index + 1}" name="${link.centerLabel}">
        <memberEnd xmi:idref="A${index + 1}.1"/>
        <memberEnd xmi:idref="A${index + 1}.2"/>
        <ownedEnd xmi:id="A${index + 1}.1" name="${nodes[fromNodeIndex - 1].text.toLowerCase()}" type="C${fromNodeIndex}" association="A${index + 1}" aggregation="shared">
          <lowerValue xmi:type="uml:LiteralInteger" xmi:id="L${index + 1}.1" value="${lowerStart}"/>
          <upperValue xmi:type="uml:LiteralUnlimitedNatural" xmi:id="U${index + 1}.1" value="${upperStart}"/>
        </ownedEnd>
        <ownedEnd xmi:id="A${index + 1}.2" name="${nodes[toNodeIndex - 1].text.toLowerCase()}" type="C${toNodeIndex}" association="A${index + 1}">
          <lowerValue xmi:type="uml:LiteralInteger" xmi:id="L${index + 1}.2" value="${lowerEnd}"/>
          <upperValue xmi:type="uml:LiteralUnlimitedNatural" xmi:id="U${index + 1}.2" value="${upperEnd}"/>
        </ownedEnd>
      </packagedElement>`;
          break;

        case "association_class":
          const associationClassNode = nodes.find(n => n.typeclass === "association_class" && n.padres.includes(link.from) && n.padres.includes(link.to));
          if (associationClassNode && !processedAssociationClasses.has(associationClassNode.key)) {
            const associationClassIndex = nodes.findIndex(n => n.key === associationClassNode.key);
            xmi += `
      <packagedElement xmi:type="uml:AssociationClass" xmi:id="AC${index + 1}" name="${associationClassNode.text}">
        <memberEnd xmi:idref="AC${index + 1}.1"/>
        <memberEnd xmi:idref="AC${index + 1}.2"/>
        <ownedEnd xmi:id="AC${index + 1}.1" name="${nodes.find(n => n.key === link.from).text.toLowerCase()}" type="C${nodes.findIndex(n => n.key === link.from) + 1}" association="AC${index + 1}">
          <lowerValue xmi:type="uml:LiteralInteger" xmi:id="L${index + 1}.1" value="${link.startLabel.split('..')[0] || '1'}"/>
          <upperValue xmi:type="uml:LiteralUnlimitedNatural" xmi:id="U${index + 1}.1" value="${link.startLabel.split('..')[1] || link.startLabel || '1'}"/>
        </ownedEnd>
        <ownedEnd xmi:id="AC${index + 1}.2" name="${nodes.find(n => n.key === link.to).text.toLowerCase()}" type="C${nodes.findIndex(n => n.key === link.to) + 1}" association="AC${index + 1}">
          <lowerValue xmi:type="uml:LiteralInteger" xmi:id="L${index + 1}.2" value="${link.endLabel.split('..')[0] || '1'}"/>
          <upperValue xmi:type="uml:LiteralUnlimitedNatural" xmi:id="U${index + 1}.2" value="${link.endLabel.split('..')[1] || link.endLabel || '1'}"/>
        </ownedEnd>`;

            associationClassNode.attributes.forEach((attr, attrIndex) => {
              const [name, type] = attr.split(':');
              xmi += `
        <ownedAttribute xmi:id="ACP${associationClassIndex + 1}.${attrIndex + 1}" name="${name}" visibility="public">
          <type xmi:type="uml:PrimitiveType" href="pathmap://UML_LIBRARIES/UMLPrimitiveTypes.library.uml#${type === 'char' ? 'String' : type}"/>
        </ownedAttribute>`;
            });

            associationClassNode.methods.forEach((method, methodIndex) => {
              xmi += `
        <ownedOperation xmi:id="ACO${associationClassIndex + 1}.${methodIndex + 1}" name="${method.split('(')[0]}">
          <ownedParameter xmi:id="ACR${associationClassIndex + 1}.${methodIndex + 1}" direction="return">
            <type xmi:type="uml:PrimitiveType" href="pathmap://UML_LIBRARIES/UMLPrimitiveTypes.library.uml#String"/>
          </ownedParameter>
        </ownedOperation>`;
            });

            xmi += `
      </packagedElement>`;

            processedAssociationClasses.add(associationClassNode.key);
          }
          break;

        default:
          break;
      }
    });

    xmi += `
    </packagedElement>
  </uml:Model>
</xmi:XMI>`;
    setXmiContent(xmi);
    downloadXMI(xmi);
  };

  const downloadXMI = (xmi) => {
    const blob = new Blob([xmi], { type: 'application/xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'modelo.xmi';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{gap:'0px',margin:'0px'}} className="exportarxmi">
      <button style={{textAlign:'left',padding:'10px',margin:'0px',fontWeight:'bold'}} onClick={generateXMI}>Exportar XML</button>
    </div>
  );
};