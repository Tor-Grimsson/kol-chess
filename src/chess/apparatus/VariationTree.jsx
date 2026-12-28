import React, { useState } from 'react'
import { Button } from '@kolkrabbi/kol-component'
import { useChessControls } from '../context/ChessControlsContext.jsx'

const VariationTree = () => {
  const { moveTree, sidelines, activeSideline, goToSidelineMove, removeSideline, moveIndex, setMoveIndex, isLoading } =
    useChessControls()

  if (isLoading) {
    return (
      <div className="flex flex-col gap-2">
        <div className="h-3 bg-oq-04 rounded animate-pulse" />
        <div className="h-3 bg-oq-04 rounded animate-pulse" />
        <div className="h-3 bg-oq-04 rounded animate-pulse" />
      </div>
    )
  }

  if (!moveTree?.length) {
    return <p className="kol-mono-12 text-fg-64">No variation data.</p>
  }

  return (
    <div className="flex flex-col gap-2 max-h-[300px] overflow-auto pr-1">
      <VariationBranch
        moves={moveTree}
        depth={0}
        moveIndex={moveIndex}
        onSelectPly={setMoveIndex}
      />
      {sidelines?.length ? (
        <div className="mt-3 border-t border-oq-08 pt-3">
          <div className="kol-helper-10 text-fg-50 mb-2">
            SIDELINES
          </div>
          {sidelines.map((line) => (
            <div key={line.id} className="flex flex-col gap-1 mb-2">
              <div className="flex items-center justify-between text-fg-80">
                <span className="kol-mono-12">
                  From move {Math.ceil((line.parentPly + 1) / 2)}
                </span>
                <Button
                  variant="danger"
                  size="xs"
                  onClick={() => removeSideline(line.id)}
                >
                  remove
                </Button>
              </div>
              <div className="flex flex-wrap gap-2 text-fg-70">
                {line.moves.map((move, idx) => (
                  <Button
                    variant={(activeSideline?.id === line.id && activeSideline?.index === idx) ? 'primary' : 'ghost'}
                    size="xs"
                    key={`${line.id}-${idx}`}
                    aria-current={(activeSideline?.id === line.id && activeSideline?.index === idx) ? 'true' : undefined}
                    onClick={() => goToSidelineMove(line.id, idx)}
                  >
                    {move.san}
                  </Button>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  )
}

const VariationBranch = ({ moves, depth, moveIndex, onSelectPly, label }) => {
  if (!moves?.length) return null

  return (
    <div className="flex flex-col gap-1">
      {label ? (
        <div className="kol-helper-10 text-fg-50">{label}</div>
      ) : null}
      {moves.map((node, idx) => (
        <VariationNode
          key={`${node.id}-${idx}`}
          node={node}
          depth={depth}
          moveIndex={moveIndex}
          onSelectPly={onSelectPly}
        />
      ))}
    </div>
  )
}

const VariationNode = ({ node, depth, moveIndex, onSelectPly }) => {
  const [expanded, setExpanded] = useState(depth === 0)
  const isActive = node.ply === moveIndex

  return (
    <div className="flex flex-col gap-1">
      <Button
        variant={isActive ? 'primary' : 'ghost'}
        size="xs"
        onClick={() => onSelectPly(node.ply)}
        aria-current={isActive ? 'true' : undefined}
        className="flex items-center justify-between text-left"
        style={{ paddingLeft: `${depth * 12 + 8}px` }}
      >
        <span className="kol-mono-12">
          {node.moveNumber}
          {node.color === 'black' ? '...' : '.'} {node.san}
        </span>
        {node.variations?.length ? (
          <span
            className="kol-mono-12 text-fg-48 ml-3"
            onClick={(event) => {
              event.stopPropagation()
              setExpanded((value) => !value)
            }}
          >
            {expanded ? '−' : '+'} {node.variations.length}
          </span>
        ) : null}
      </Button>

      {expanded &&
        node.variations?.map((variation, idx) => (
          <div key={`${node.id}-variation-${idx}`} className="border-l border-oq-08 ml-2 pl-2">
            <VariationBranch
              moves={variation}
              depth={depth + 1}
              moveIndex={moveIndex}
              onSelectPly={onSelectPly}
              label={idx === 0 ? 'Variation' : undefined}
            />
          </div>
        ))}
    </div>
  )
}

export default VariationTree
