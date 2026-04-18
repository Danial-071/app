import { useState, useMemo, useCallback } from 'react';
import {
  Lock, Unlock, Plus, Trash2, ChevronUp, ChevronDown,
  ChevronRight, AlertTriangle, Layers, ArrowDownCircle, Copy, Check
} from 'lucide-react';
import { ALGORITHMS, AVAILABLE_NODES, executePipeline } from './utils/cryptoManager';
import './index.css';

// Color map for cipher types
const CIPHER_COLORS = {
  caesar: 'var(--cipher-caesar)',
  xor: 'var(--cipher-xor)',
  vigenere: 'var(--cipher-vigenere)',
  base64: 'var(--cipher-base64)',
  reverse: 'var(--cipher-reverse)',
};

const CIPHER_DESCRIPTIONS = {
  caesar: 'Shift',
  xor: 'XOR',
  vigenere: 'Poly',
  base64: 'Enc',
  reverse: 'Rev',
};

/* ===== Config Field ===== */
function ConfigField({ algoId, configKey, value, onChange }) {
  const fields = {
    'caesar:shift': { label: 'Shift Amount', type: 'number', placeholder: '3' },
    'xor:key': { label: 'XOR Key', type: 'text', placeholder: 'e.g. mysecret' },
    'vigenere:keyword': { label: 'Keyword', type: 'text', placeholder: 'e.g. CIPHER' },
  };

  const fieldKey = `${algoId}:${configKey}`;
  const field = fields[fieldKey];
  if (!field) return null;

  return (
    <div className="config-field">
      <label>{field.label}</label>
      <input
        type={field.type}
        value={value}
        onChange={e => onChange(configKey, e.target.value)}
        placeholder={field.placeholder}
      />
    </div>
  );
}

/* ===== Node Card ===== */
function NodeCard({ node, displayIndex, originalIndex, totalNodes, updateNodeConfig, removeNode, moveNode, outputText }) {
  const algo = ALGORITHMS[node.type];
  const color = CIPHER_COLORS[node.type];
  const configKeys = Object.keys(node.config);
  const hasConfig = configKeys.length > 0;

  return (
    <div className="node-card" id={`node-${node.id}`}>
      {/* Color accent bar */}
      <div className="node-card-accent" style={{ background: `linear-gradient(90deg, ${color}, transparent)` }} />

      <div className="node-card-inner">
        {/* Header */}
        <div className="node-header">
          <div className="node-title-group">
            <div className="node-step" style={{ background: color }}>
              {displayIndex + 1}
            </div>
            <div>
              <div className="node-name">{algo.name}</div>
              <span className="node-type-tag" style={{ color, border: `1px solid ${color}` }}>
                {CIPHER_DESCRIPTIONS[node.type]}
              </span>
            </div>
          </div>

          <div className="node-controls">
            <button
              className="icon-btn"
              onClick={() => moveNode(originalIndex, -1)}
              disabled={originalIndex === 0}
              title="Move up in pipeline"
            >
              <ChevronUp size={16} />
            </button>
            <button
              className="icon-btn"
              onClick={() => moveNode(originalIndex, 1)}
              disabled={originalIndex === totalNodes - 1}
              title="Move down in pipeline"
            >
              <ChevronDown size={16} />
            </button>
            <button
              className="icon-btn danger"
              onClick={() => removeNode(originalIndex)}
              title="Remove node"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>

        {/* Config */}
        {hasConfig && (
          <div className="node-config">
            {configKeys.map(key => (
              <ConfigField
                key={key}
                algoId={node.type}
                configKey={key}
                value={node.config[key]}
                onChange={(k, val) => updateNodeConfig(originalIndex, k, val)}
              />
            ))}
          </div>
        )}

        {/* Output inside card */}
        {outputText !== undefined && outputText !== '' && (
          <div className="node-output-section">
            <div className="node-output-label">Output</div>
            <div className="node-output-value">{outputText}</div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ===== Flow Connector ===== */
function FlowConnector() {
  return (
    <div className="flow-connector">
      <div className="flow-line" />
      <ArrowDownCircle size={16} className="flow-arrow" />
      <div className="flow-line" />
    </div>
  );
}

/* ===== App ===== */
function App() {
  const [pipeline, setPipeline] = useState([
    { id: 'n1', type: 'caesar', config: { shift: 3 } },
    { id: 'n2', type: 'vigenere', config: { keyword: 'KEY' } },
    { id: 'n3', type: 'xor', config: { key: 'secret' } },
  ]);

  const [mode, setMode] = useState('encrypt');
  const [inputText, setInputText] = useState('HELLOWORLD');
  const [copied, setCopied] = useState(false);

  const addNode = useCallback((type) => {
    const defaultConf = { ...ALGORITHMS[type].defaultConfig };
    setPipeline(prev => [
      ...prev,
      {
        id: `n_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        type,
        config: defaultConf,
      },
    ]);
  }, []);

  const removeNode = useCallback((index) => {
    setPipeline(prev => prev.filter((_, i) => i !== index));
  }, []);

  const moveNode = useCallback((index, dir) => {
    setPipeline(prev => {
      if (index + dir < 0 || index + dir >= prev.length) return prev;
      const next = [...prev];
      [next[index], next[index + dir]] = [next[index + dir], next[index]];
      return next;
    });
  }, []);

  const updateNodeConfig = useCallback((index, key, value) => {
    setPipeline(prev => {
      const next = prev.map((node, i) => {
        if (i !== index) return node;
        return { ...node, config: { ...node.config, [key]: value } };
      });
      return next;
    });
  }, []);

  // Execute pipeline
  const executionResult = useMemo(() => {
    return executePipeline(inputText, pipeline, mode);
  }, [inputText, pipeline, mode]);

  // Always display nodes in pipeline (forward) order.
  // The execution engine handles the internal reversal for decrypt mode.
  const displayNodes = pipeline;

  const isValid = pipeline.length >= 3;

  const copyOutput = () => {
    navigator.clipboard.writeText(executionResult.finalOutput || '');
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="app-container">
      {/* ===== Sidebar ===== */}
      <aside className="sidebar">
        <div className="sidebar-inner">
          {/* Logo */}
          <div>
            <div className="logo">
              <div className="logo-icon">
                <Layers size={22} color="#000" />
              </div>
              <div>
                <div className="logo-text">Cascade</div>
                <div className="logo-sub">Encryption Engine</div>
              </div>
            </div>
          </div>

          {/* Mode Toggle */}
          <div className="mode-section">
            <div className="section-header">Mode</div>
            <div className="mode-toggle">
              <button
                className={`mode-btn ${mode === 'encrypt' ? 'active' : ''}`}
                onClick={() => setMode('encrypt')}
              >
                <Lock size={14} /> Encrypt
              </button>
              <button
                className={`mode-btn ${mode === 'decrypt' ? 'active' : ''}`}
                onClick={() => setMode('decrypt')}
              >
                <Unlock size={14} /> Decrypt
              </button>
            </div>
            <div className="mode-indicator">
              {mode === 'encrypt'
                ? <>Flow: <strong>Node 1 → Node {pipeline.length}</strong> (forward)</>
                : <>Flow: <strong>Node {pipeline.length} → Node 1</strong> (reverse)</>}
            </div>
          </div>

          {/* Cipher Library */}
          <div>
            <div className="section-header">Cipher Library</div>
            <div className="cipher-library">
              {AVAILABLE_NODES.map(algo => (
                <button
                  key={algo.id}
                  className="add-cipher-btn"
                  onClick={() => addNode(algo.id)}
                >
                  <span className="cipher-dot" style={{ background: CIPHER_COLORS[algo.id] }} />
                  <span>{algo.name}</span>
                  {Object.keys(algo.defaultConfig).length === 0 && (
                    <span className="cipher-tag">auto</span>
                  )}
                  <Plus size={14} className="add-cipher-plus" />
                </button>
              ))}
            </div>
          </div>

          {/* Input */}
          <div className="input-section">
            <div className="section-header">
              {mode === 'encrypt' ? 'Plaintext Input' : 'Ciphertext Input'}
            </div>
            <textarea
              placeholder={mode === 'encrypt' ? 'Enter your plaintext here...' : 'Paste ciphertext to decrypt...'}
              value={inputText}
              onChange={e => setInputText(e.target.value)}
            />
            <div className="char-count">{inputText.length} characters</div>
          </div>
        </div>
      </aside>

      {/* ===== Main ===== */}
      <main className="main-content">
        <div className="top-bar">
          <h2>Pipeline{mode === 'decrypt' ? ' (Decrypt Mode)' : ''}</h2>
          <div className="top-bar-info">
            <div className="pipeline-status">
              <span className={`status-dot ${isValid ? 'valid' : 'invalid'}`} />
              {isValid ? 'Ready' : 'Need 3+ nodes'}
            </div>
            <div className="node-count-badge">
              {pipeline.length} node{pipeline.length !== 1 ? 's' : ''}
            </div>
          </div>
        </div>

        <div className="pipeline-scroll">
          <div className="pipeline-flow">
            {/* Minimum warning */}
            {!isValid && (
              <div className="warning-banner">
                <AlertTriangle size={16} />
                Pipeline requires at least 3 cipher nodes to produce a valid output.
              </div>
            )}

            {/* Input data box */}
            <div className="data-box data-box-input">
              <div className="data-box-label">
                {mode === 'encrypt' ? '🔓 Plaintext' : '🔒 Ciphertext'}
              </div>
              <div className="data-box-text">{inputText || '(empty)'}</div>
            </div>

            {pipeline.length === 0 && (
              <div className="empty-state">
                <div className="empty-state-icon">⛓️</div>
                <h3>No cipher nodes yet</h3>
                <p>Add nodes from the sidebar to build your encryption pipeline.</p>
              </div>
            )}

            {/* Nodes */}
            {displayNodes.map((node, i) => {
              const originalIndex = i;

              // Find this node's output in intermediate steps
              const stepIdx = executionResult.intermediateSteps.findIndex(s => s.nodeId === node.id);
              const outputText = stepIdx > -1 ? executionResult.intermediateSteps[stepIdx].text : '';

              return (
                <div key={node.id} style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <FlowConnector />
                  <NodeCard
                    node={node}
                    displayIndex={i}
                    originalIndex={originalIndex}
                    totalNodes={pipeline.length}
                    updateNodeConfig={updateNodeConfig}
                    removeNode={removeNode}
                    moveNode={moveNode}
                    outputText={outputText}
                  />
                </div>
              );
            })}

            {/* Final Output */}
            {pipeline.length > 0 && (
              <>
                <FlowConnector />
                <div className="data-box data-box-output" style={{ cursor: 'pointer' }} onClick={copyOutput}>
                  <div className="data-box-label">
                    {mode === 'encrypt' ? '🔒 Final Ciphertext' : '🔓 Recovered Plaintext'}
                    <span style={{ marginLeft: '8px', fontSize: '10px', opacity: 0.6 }}>
                      {copied ? <><Check size={12} /> Copied!</> : <><Copy size={12} /> Click to copy</>}
                    </span>
                  </div>
                  <div className="data-box-text">
                    {executionResult.finalOutput || '...'}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
