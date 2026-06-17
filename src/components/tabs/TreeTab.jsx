import { useState, useMemo } from 'react'
import { evaluateTreeNode } from '../../hooks/useXGBoost.js'

function flattenTree(node, nodes = [], edges = []) {
  nodes.push(node)
  if (node.children) {
    node.children.forEach(child => {
      edges.push({ from: node.nodeid, to: child.nodeid, label: child.nodeid === node.yes ? 'YES' : 'NO' })
      flattenTree(child, nodes, edges)
    })
  }
  return { nodes, edges }
}

function layoutTree(root) {
  const positions = {}
  const levelWidths = {}

  function measure(node, depth) {
    if (!levelWidths[depth]) levelWidths[depth] = 0
    if (!node.children || node.children.length === 0) {
      positions[node.nodeid] = { depth, index: levelWidths[depth]++ }
    } else {
      node.children.forEach(c => measure(c, depth + 1))
      const childPositions = node.children.map(c => positions[c.nodeid]?.index ?? 0)
      positions[node.nodeid] = { depth, index: (Math.min(...childPositions) + Math.max(...childPositions)) / 2 }
    }
  }
  measure(root, 0)
  return positions
}

const FEATURE_DISPLAY = {
  credit_score: 'Credit Score', debt_to_income: 'Debt/Inc', historical_defaults: 'Defaults',
  income: 'Income', emp_length: 'Tenure', loan_amount: 'Loan Amt', age: 'Age', home_ownership: 'Home'
}

export default function TreeTab({ modelData, inputs, treePaths }) {
  const [selectedTree, setSelectedTree] = useState(0)
  if (!modelData || !modelData.trees) return null

  const tree = modelData.trees[selectedTree]
  const activePath = treePaths?.[selectedTree] ?? []

  const { nodes, edges } = useMemo(() => flattenTree(tree), [tree])
  const positions = useMemo(() => layoutTree(tree), [tree])

  // Compute SVG layout
  const NODE_W = 110, NODE_H = 56, H_GAP = 130, V_GAP = 90, PAD = 60
  const maxIndex = Math.max(...Object.values(positions).map(p => p.index))
  const maxDepth = Math.max(...Object.values(positions).map(p => p.depth))
  const svgW = Math.max(600, (maxIndex + 1) * H_GAP + PAD * 2)
  const svgH = (maxDepth + 1) * V_GAP + PAD * 2

  function nodeXY(nodeid) {
    const p = positions[nodeid]
    if (!p) return { x: 0, y: 0 }
    return { x: PAD + p.index * H_GAP + H_GAP / 2, y: PAD + p.depth * V_GAP + NODE_H / 2 }
  }

  const { value: leafValue } = useMemo(() => evaluateTreeNode(tree, inputs), [tree, inputs])

  // Depth and leaf count stats
  function treeDepth(node) {
    if (!node.children || !node.children.length) return 0
    return 1 + Math.max(...node.children.map(treeDepth))
  }
  const depth = treeDepth(tree)
  const leafCount = nodes.filter(n => n.leaf !== undefined).length

  return (
    <div className="tab-pane">
      <div className="tree-inspector-layout">

        {/* Controls */}
        <div className="dashboard-card tree-controls-card">
          <div className="card-header-clean"><h3>Tree Inspector</h3></div>

          <div className="tree-selector-container">
            <label>Select Estimator</label>
            <select className="tree-select" value={selectedTree} onChange={e => setSelectedTree(+e.target.value)}>
              {modelData.trees.map((_, i) => (
                <option key={i} value={i}>Tree #{i + 1}</option>
              ))}
            </select>
          </div>

          <div className="tree-info-panel">
            <div className="tree-info-row">
              <span>Tree Depth</span>
              <span className="bold">{depth} levels</span>
            </div>
            <div className="tree-info-row">
              <span>Total Nodes</span>
              <span className="bold">{nodes.length}</span>
            </div>
            <div className="tree-info-row">
              <span>Leaf Nodes</span>
              <span className="bold">{leafCount}</span>
            </div>
            <div className="tree-info-row">
              <span>Active Path Nodes</span>
              <span className="bold text-glow-green">{activePath.length}</span>
            </div>
            <div className="tree-info-row">
              <span>Leaf Output Value</span>
              <span className="bold text-glow-green">{leafValue?.toFixed(4)}</span>
            </div>
          </div>

          <div className="tree-legend">
            <div className="legend-item"><span className="legend-color node-active" />Active Path</div>
            <div className="legend-item"><span className="legend-color node-leaf" />Leaf Node</div>
            <div className="legend-item"><span className="legend-color node-inactive" />Inactive</div>
          </div>
        </div>

        {/* SVG Canvas */}
        <div className="dashboard-card tree-canvas-card">
          <div className="card-header-clean">
            <h3>Decision Tree Visualization</h3>
            <p className="subtitle-text">Neon path shows the route taken by the current applicant's feature values.</p>
          </div>
          <div className="tree-visualizer-container">
            <svg width={svgW} height={svgH} style={{ display: 'block' }}>
              {/* Edges */}
              {edges.map(e => {
                const from = nodeXY(e.from)
                const to   = nodeXY(e.to)
                const isActive = activePath.includes(e.from) && activePath.includes(e.to)
                const mx = (from.x + to.x) / 2
                const my = (from.y + to.y) / 2
                return (
                  <g key={`${e.from}-${e.to}`}>
                    <line
                      x1={from.x} y1={from.y + NODE_H / 2 - 6}
                      x2={to.x}   y2={to.y   - NODE_H / 2 + 6}
                      className={`tree-edge${isActive ? ' active' : ''}`}
                    />
                    <text x={mx} y={my} className={`tree-edge-label${isActive ? ' active' : ''}`}>
                      {e.label}
                    </text>
                  </g>
                )
              })}
              {/* Nodes */}
              {nodes.map(node => {
                const { x, y } = nodeXY(node.nodeid)
                const isLeaf   = node.leaf !== undefined
                const isActive = activePath.includes(node.nodeid)
                const cls = `tree-node-circle${isLeaf ? ' leaf' : ''}${isActive ? ' active' : ''}`
                const label = isLeaf
                  ? node.leaf.toFixed(3)
                  : (FEATURE_DISPLAY[node.split] || node.split)
                const sublabel = !isLeaf ? `< ${node.split_condition?.toFixed(1)}` : null

                return (
                  <g key={node.nodeid}>
                    <rect
                      x={x - NODE_W / 2} y={y - NODE_H / 2}
                      width={NODE_W} height={NODE_H} rx={6}
                      className={cls}
                    />
                    <text
                      x={x} y={sublabel ? y - 4 : y + 5}
                      className={`tree-node-text${isActive ? ' active' : ''}`}
                      style={{ fontSize: 10, fontWeight: isLeaf ? 400 : 700, fill: isLeaf ? 'var(--color-orange)' : isActive ? 'var(--color-primary)' : 'var(--text-primary)' }}
                    >
                      {label}
                    </text>
                    {sublabel && (
                      <text
                        x={x} y={y + 12}
                        className={`tree-split-label${isActive ? ' active' : ''}`}
                      >
                        {sublabel}
                      </text>
                    )}
                  </g>
                )
              })}
            </svg>
          </div>
        </div>

      </div>
    </div>
  )
}
