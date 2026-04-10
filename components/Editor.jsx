import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import { changeTree } from '../store/arbolReducer';
import { useAppContext } from '../store/arbolContext';
import { crearArbol, crearArbolVacio, serializarArbol } from '../utils/binaryTree';
import styles from '../styles/Arbol.module.css';

function clonarArbol(arbol) {
  return JSON.parse(JSON.stringify(arbol));
}

function findNode(arbol, nodeId) {
  const queue = [arbol];
  while (queue.length > 0) {
    const current = queue.shift();
    if (current.id === nodeId) return current;
    if (current.S) queue.push(current.S);
    if (current.N) queue.push(current.N);
  }
  return null;
}

function getNextId(arbol) {
  const queue = [arbol];
  let maxId = 0;
  while (queue.length > 0) {
    const current = queue.shift();
    maxId = Math.max(maxId, current.id || 0);
    if (current.S) queue.push(current.S);
    if (current.N) queue.push(current.N);
  }
  return maxId + 1;
}

export default function Editor() {
  const { arbol, dispatchArbol } = useAppContext();
  const router = useRouter();
  const [selectedNodeId, setSelectedNodeId] = useState(arbol.id);
  const [desc, setDesc] = useState('');
  const [tipo, setTipo] = useState('condicion');
  const [esVerdadero, setEsVerdadero] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

  const selectedNode = useMemo(() => findNode(arbol, selectedNodeId) || arbol, [arbol, selectedNodeId]);

  useEffect(() => {
    setSelectedNodeId(selectedNode.id);
    setDesc(selectedNode.desc || '');
    setTipo(selectedNode.tipo);
    setEsVerdadero(Boolean(selectedNode.esVerdadero));
  }, [selectedNode]);

  const applyTree = (tree) => {
    dispatchArbol(changeTree(crearArbol(tree)));
  };

  const handleCreateTree = () => {
    setSaveMessage('');
    const nuevoArbol = crearArbolVacio();
    applyTree(nuevoArbol);
    setSelectedNodeId(1);
  };

  const handleNodeUpdate = (e) => {
    e.preventDefault();
    setSaveMessage('');
    const tree = clonarArbol(arbol);
    const node = findNode(tree, selectedNode.id);
    if (!node) return;

    node.desc = desc;
    node.tipo = tipo;
    if (tipo === 'condicion') {
      node.esVerdadero = esVerdadero;
      if (!node.S) {
        node.S = { id: getNextId(tree), tipo: 'accion', desc: 'Acción para verdadero' };
      }
      if (!node.N) {
        node.N = { id: getNextId(tree), tipo: 'accion', desc: 'Acción para falso' };
      }
    } else {
      delete node.esVerdadero;
      delete node.S;
      delete node.N;
    }

    applyTree(tree);
  };

  const handleAddChild = (branch) => {
    setSaveMessage('');
    const tree = clonarArbol(arbol);
    const node = findNode(tree, selectedNode.id);
    if (!node || node.tipo !== 'condicion') return;
    node[branch] = {
      id: getNextId(tree),
      tipo: 'accion',
      desc: `Nueva acción ${branch}`,
    };
    applyTree(tree);
  };

  const handleSaveTree = async () => {
    setSaveMessage('Guardando...');
    const payload = serializarArbol(clonarArbol(arbol));
    const response = await fetch('/api/trees', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tree: payload }),
    });

    if (!response.ok) {
      setSaveMessage('No se pudo guardar el árbol.');
      return;
    }

    const data = await response.json();
    setSaveMessage(`Árbol guardado con id ${data.id}.`);
    router.push(`/tree/${data.id}`);
  };

  return (
    <aside className={styles.editorPanel}>
      <h2>Editor de árbol</h2>
      <label htmlFor="node-selector">Nodo seleccionado</label>
      <select
        id="node-selector"
        value={selectedNode.id}
        onChange={(e) => setSelectedNodeId(Number(e.target.value))}
      >
        {[...arbol.condiciones, ...arbol.acciones].map((node) => (
          <option key={node.id} value={node.id}>{`${node.alias} - ${node.desc}`}</option>
        ))}
      </select>

      <form onSubmit={handleNodeUpdate} className={styles.editorForm}>
        <label htmlFor="node-desc">Descripción</label>
        <input id="node-desc" value={desc} onChange={(e) => setDesc(e.target.value)} />

        <label htmlFor="node-type">Tipo</label>
        <select id="node-type" value={tipo} onChange={(e) => setTipo(e.target.value)}>
          <option value="condicion">Condición</option>
          <option value="accion">Acción</option>
        </select>

        {tipo === 'condicion' && (
          <label className={styles.inlineLabel} htmlFor="node-bool">
            <input
              id="node-bool"
              type="checkbox"
              checked={esVerdadero}
              onChange={(e) => setEsVerdadero(e.target.checked)}
            />
            Estado verdadero
          </label>
        )}

        <button type="submit">Actualizar nodo</button>
      </form>

      <div className={styles.editorActions}>
        <button type="button" onClick={() => handleAddChild('S')} disabled={selectedNode.tipo !== 'condicion'}>
          Crear hijo S
        </button>
        <button type="button" onClick={() => handleAddChild('N')} disabled={selectedNode.tipo !== 'condicion'}>
          Crear hijo N
        </button>
        <button type="button" onClick={handleCreateTree}>Nuevo árbol</button>
        <button type="button" onClick={handleSaveTree}>Guardar como nuevo árbol</button>
      </div>

      {saveMessage && <p className={styles.editorMessage}>{saveMessage}</p>}
    </aside>
  );
}
