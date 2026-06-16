import { Box } from '@mui/material';
import { TreeGrowthStage, FruitType } from '@/types/orchard';
import { useMemo } from 'react';

interface AnimatedTreeProps {
  type: FruitType;
  stage: TreeGrowthStage;
  fruitsCount?: number;
}

// Use PascalCase keys to match backend enum values
const TREE_COLORS: Record<FruitType, { trunk: string; leaves: string; leafDark: string; fruit: string; fruitHighlight: string }> = {
  Apple: { trunk: '#6d4c41', leaves: '#66bb6a', leafDark: '#43a047', fruit: '#e53935', fruitHighlight: '#ef5350' },
  Cherry: { trunk: '#5d4037', leaves: '#81c784', leafDark: '#4caf50', fruit: '#c62828', fruitHighlight: '#e53935' },
  Orange: { trunk: '#6d4c41', leaves: '#7cb342', leafDark: '#558b2f', fruit: '#ff9800', fruitHighlight: '#ffb74d' },
  Pear: { trunk: '#795548', leaves: '#9ccc65', leafDark: '#7cb342', fruit: '#c0ca33', fruitHighlight: '#d4e157' },
  Peach: { trunk: '#8d6e63', leaves: '#aed581', leafDark: '#8bc34a', fruit: '#ffab91', fruitHighlight: '#ffccbc' },
  Lemon: { trunk: '#6d4c41', leaves: '#a5d6a7', leafDark: '#81c784', fruit: '#fdd835', fruitHighlight: '#ffee58' },
};

// Use PascalCase keys to match backend enum values
const STAGE_CONFIG: Record<TreeGrowthStage, { 
  scale: number;
  leavesCount: number;
  showFruits: boolean;
}> = {
  Seed: { scale: 0, leavesCount: 0, showFruits: false },
  Sprout: { scale: 0.3, leavesCount: 2, showFruits: false },
  Sapling: { scale: 0.5, leavesCount: 4, showFruits: false },
  Young: { scale: 0.7, leavesCount: 6, showFruits: false },
  Mature: { scale: 0.9, leavesCount: 8, showFruits: false },
  Fruiting: { scale: 1, leavesCount: 10, showFruits: true },
};

export default function AnimatedTree({ type, stage, fruitsCount = 0 }: AnimatedTreeProps) {
  const colors = TREE_COLORS[type];
  const config = STAGE_CONFIG[stage];
  
  const uniqueId = useMemo(() => Math.random().toString(36).substr(2, 9), []);

  if (stage === 'Seed') {
    return (
      <Box sx={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <svg width="100%" height="100%" viewBox="0 0 80 80" preserveAspectRatio="xMidYMid meet">
          <ellipse cx="40" cy="62" rx="14" ry="5" fill="#8B7355" opacity="0.5" />
          <ellipse cx="40" cy="56" rx="5" ry="7" fill="#A0522D">
            <animate attributeName="cy" values="57;55;57" dur="2s" repeatCount="indefinite" />
          </ellipse>
          <ellipse cx="38" cy="53" rx="1.5" ry="2" fill="#D2B48C" opacity="0.5" />
        </svg>
      </Box>
    );
  }

  const displayFruits = config.showFruits ? Math.min(Math.ceil(fruitsCount / 5), 6) : 0;

  return (
    <Box sx={{ 
      width: '100%', 
      height: '100%', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      overflow: 'hidden',
    }}>
      <svg 
        width="100%" 
        height="100%" 
        viewBox="0 0 80 80" 
        preserveAspectRatio="xMidYMid meet"
        style={{ maxWidth: '100%', maxHeight: '100%' }}
      >
        <defs>
          <radialGradient id={`leaf-${uniqueId}`} cx="30%" cy="30%" r="70%">
            <stop offset="0%" stopColor={colors.leaves} />
            <stop offset="100%" stopColor={colors.leafDark} />
          </radialGradient>
          <radialGradient id={`fruit-${uniqueId}`} cx="30%" cy="30%" r="70%">
            <stop offset="0%" stopColor={colors.fruitHighlight} />
            <stop offset="70%" stopColor={colors.fruit} />
          </radialGradient>
          <filter id={`shadow-${uniqueId}`} x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow dx="0" dy="1" stdDeviation="1" floodOpacity="0.2"/>
          </filter>
        </defs>

        <g transform={`translate(40, 70) scale(${config.scale})`} style={{ transformOrigin: '0 0' }}>
          {/* Ground shadow */}
          <ellipse cx="0" cy="5" rx="18" ry="4" fill="rgba(0,0,0,0.1)" />
          
          {/* Trunk */}
          <rect x="-4" y="-35" width="8" height="38" rx="2" fill={colors.trunk} />
          <rect x="-2" y="-33" width="2" height="30" rx="1" fill="rgba(255,255,255,0.1)" />
          
          {/* Branches */}
          <rect x="-12" y="-28" width="8" height="3" rx="1" fill={colors.trunk} transform="rotate(-30, -8, -26)" />
          <rect x="4" y="-30" width="8" height="3" rx="1" fill={colors.trunk} transform="rotate(25, 8, -28)" />

          {/* Tree crown - leaves cluster */}
          <g>
            <animateTransform
              attributeName="transform"
              type="rotate"
              values="-1 0 -40;1 0 -40;-1 0 -40"
              dur="4s"
              repeatCount="indefinite"
            />
            <g filter={`url(#shadow-${uniqueId})`}>
            {/* Back leaves */}
            <circle cx="-12" cy="-38" r="10" fill={colors.leafDark} opacity="0.8" />
            <circle cx="12" cy="-38" r="10" fill={colors.leafDark} opacity="0.8" />
            <circle cx="0" cy="-48" r="10" fill={colors.leafDark} opacity="0.8" />
            
            {/* Main crown */}
            <ellipse cx="0" cy="-40" rx="20" ry="16" fill={`url(#leaf-${uniqueId})`} />
            
            {/* Front leaves for depth */}
            <circle cx="-8" cy="-42" r="8" fill={colors.leaves} opacity="0.9" />
            <circle cx="8" cy="-44" r="7" fill={colors.leaves} opacity="0.9" />
            <circle cx="0" cy="-50" r="6" fill={colors.leaves} opacity="0.8" />
            
            {/* Additional leaf clusters based on growth */}
            {config.leavesCount >= 6 && (
              <>
                <circle cx="-14" cy="-44" r="6" fill={colors.leaves} opacity="0.7" />
                <circle cx="14" cy="-42" r="6" fill={colors.leaves} opacity="0.7" />
              </>
            )}
            {config.leavesCount >= 8 && (
              <>
                <circle cx="-6" cy="-52" r="5" fill={colors.leaves} opacity="0.6" />
                <circle cx="6" cy="-54" r="4" fill={colors.leaves} opacity="0.6" />
              </>
            )}
            </g>
          </g>

          {/* Fruits */}
          {displayFruits > 0 && (
            <g>
              {displayFruits >= 1 && (
                <g>
                  {type === 'Apple' && <AppleFruit cx={-8} cy={-32} id={`${uniqueId}-1`} color={colors.fruit} highlight={colors.fruitHighlight} />}
                  {type === 'Cherry' && <CherryFruit cx={-8} cy={-32} id={`${uniqueId}-1`} color={colors.fruit} highlight={colors.fruitHighlight} />}
                  {type === 'Orange' && <OrangeFruit cx={-8} cy={-32} id={`${uniqueId}-1`} color={colors.fruit} highlight={colors.fruitHighlight} />}
                  {type === 'Pear' && <PearFruit cx={-8} cy={-32} id={`${uniqueId}-1`} color={colors.fruit} highlight={colors.fruitHighlight} />}
                  {type === 'Peach' && <PeachFruit cx={-8} cy={-32} id={`${uniqueId}-1`} color={colors.fruit} highlight={colors.fruitHighlight} />}
                  {type === 'Lemon' && <LemonFruit cx={-8} cy={-32} id={`${uniqueId}-1`} color={colors.fruit} highlight={colors.fruitHighlight} />}
                </g>
              )}
              {displayFruits >= 2 && (
                <g>
                  {type === 'Apple' && <AppleFruit cx={8} cy={-34} id={`${uniqueId}-2`} color={colors.fruit} highlight={colors.fruitHighlight} delay={0.3} />}
                  {type === 'Cherry' && <CherryFruit cx={8} cy={-34} id={`${uniqueId}-2`} color={colors.fruit} highlight={colors.fruitHighlight} delay={0.3} />}
                  {type === 'Orange' && <OrangeFruit cx={8} cy={-34} id={`${uniqueId}-2`} color={colors.fruit} highlight={colors.fruitHighlight} delay={0.3} />}
                  {type === 'Pear' && <PearFruit cx={8} cy={-34} id={`${uniqueId}-2`} color={colors.fruit} highlight={colors.fruitHighlight} delay={0.3} />}
                  {type === 'Peach' && <PeachFruit cx={8} cy={-34} id={`${uniqueId}-2`} color={colors.fruit} highlight={colors.fruitHighlight} delay={0.3} />}
                  {type === 'Lemon' && <LemonFruit cx={8} cy={-34} id={`${uniqueId}-2`} color={colors.fruit} highlight={colors.fruitHighlight} delay={0.3} />}
                </g>
              )}
              {displayFruits >= 3 && (
                <g>
                  {type === 'Apple' && <AppleFruit cx={0} cy={-44} id={`${uniqueId}-3`} color={colors.fruit} highlight={colors.fruitHighlight} delay={0.6} />}
                  {type === 'Cherry' && <CherryFruit cx={0} cy={-44} id={`${uniqueId}-3`} color={colors.fruit} highlight={colors.fruitHighlight} delay={0.6} />}
                  {type === 'Orange' && <OrangeFruit cx={0} cy={-44} id={`${uniqueId}-3`} color={colors.fruit} highlight={colors.fruitHighlight} delay={0.6} />}
                  {type === 'Pear' && <PearFruit cx={0} cy={-44} id={`${uniqueId}-3`} color={colors.fruit} highlight={colors.fruitHighlight} delay={0.6} />}
                  {type === 'Peach' && <PeachFruit cx={0} cy={-44} id={`${uniqueId}-3`} color={colors.fruit} highlight={colors.fruitHighlight} delay={0.6} />}
                  {type === 'Lemon' && <LemonFruit cx={0} cy={-44} id={`${uniqueId}-3`} color={colors.fruit} highlight={colors.fruitHighlight} delay={0.6} />}
                </g>
              )}
              {displayFruits >= 4 && (
                <g>
                  {type === 'Apple' && <AppleFruit cx={-12} cy={-40} id={`${uniqueId}-4`} color={colors.fruit} highlight={colors.fruitHighlight} delay={0.9} />}
                  {type === 'Cherry' && <CherryFruit cx={-12} cy={-40} id={`${uniqueId}-4`} color={colors.fruit} highlight={colors.fruitHighlight} delay={0.9} />}
                  {type === 'Orange' && <OrangeFruit cx={-12} cy={-40} id={`${uniqueId}-4`} color={colors.fruit} highlight={colors.fruitHighlight} delay={0.9} />}
                  {type === 'Pear' && <PearFruit cx={-12} cy={-40} id={`${uniqueId}-4`} color={colors.fruit} highlight={colors.fruitHighlight} delay={0.9} />}
                  {type === 'Peach' && <PeachFruit cx={-12} cy={-40} id={`${uniqueId}-4`} color={colors.fruit} highlight={colors.fruitHighlight} delay={0.9} />}
                  {type === 'Lemon' && <LemonFruit cx={-12} cy={-40} id={`${uniqueId}-4`} color={colors.fruit} highlight={colors.fruitHighlight} delay={0.9} />}
                </g>
              )}
              {displayFruits >= 5 && (
                <g>
                  {type === 'Apple' && <AppleFruit cx={12} cy={-42} id={`${uniqueId}-5`} color={colors.fruit} highlight={colors.fruitHighlight} delay={1.2} />}
                  {type === 'Cherry' && <CherryFruit cx={12} cy={-42} id={`${uniqueId}-5`} color={colors.fruit} highlight={colors.fruitHighlight} delay={1.2} />}
                  {type === 'Orange' && <OrangeFruit cx={12} cy={-42} id={`${uniqueId}-5`} color={colors.fruit} highlight={colors.fruitHighlight} delay={1.2} />}
                  {type === 'Pear' && <PearFruit cx={12} cy={-42} id={`${uniqueId}-5`} color={colors.fruit} highlight={colors.fruitHighlight} delay={1.2} />}
                  {type === 'Peach' && <PeachFruit cx={12} cy={-42} id={`${uniqueId}-5`} color={colors.fruit} highlight={colors.fruitHighlight} delay={1.2} />}
                  {type === 'Lemon' && <LemonFruit cx={12} cy={-42} id={`${uniqueId}-5`} color={colors.fruit} highlight={colors.fruitHighlight} delay={1.2} />}
                </g>
              )}
            </g>
          )}
        </g>
      </svg>
    </Box>
  );
}

interface FruitProps {
  cx: number;
  cy: number;
  id: string;
  color: string;
  highlight: string;
  delay?: number;
}

function AppleFruit({ cx, cy, id, color, highlight, delay = 0 }: FruitProps) {
  return (
    <g>
      <defs>
        <radialGradient id={`apple-grad-${id}`} cx="30%" cy="25%" r="60%">
          <stop offset="0%" stopColor={highlight} />
          <stop offset="100%" stopColor={color} />
        </radialGradient>
      </defs>
      <ellipse cx={cx} cy={cy} rx="4" ry="4.5" fill={`url(#apple-grad-${id})`}>
        <animate attributeName="cy" values={`${cy};${cy-1};${cy}`} dur={`${2+delay}s`} repeatCount="indefinite" begin={`${delay}s`} />
      </ellipse>
      <ellipse cx={cx-1.5} cy={cy-1} rx="1" ry="0.5" fill="white" opacity="0.4" />
      <rect x={cx-0.5} y={cy-6} width="1" height="2" rx="0.5" fill="#5D4037" />
      <ellipse cx={cx+1} cy={cy-5.5} rx="1.5" ry="1" fill="#4CAF50" transform={`rotate(30, ${cx+1}, ${cy-5.5})`} />
    </g>
  );
}

function CherryFruit({ cx, cy, id, color, highlight, delay = 0 }: FruitProps) {
  return (
    <g>
      <defs>
        <radialGradient id={`cherry-grad-${id}`} cx="30%" cy="25%" r="60%">
          <stop offset="0%" stopColor={highlight} />
          <stop offset="100%" stopColor={color} />
        </radialGradient>
      </defs>
      <path d={`M${cx} ${cy-5} Q${cx+2} ${cy-8} ${cx+3} ${cy-6}`} stroke="#5D4037" strokeWidth="0.8" fill="none" />
      <path d={`M${cx} ${cy-5} Q${cx-2} ${cy-7} ${cx-4} ${cy-5}`} stroke="#5D4037" strokeWidth="0.8" fill="none" />
      <circle cx={cx+3} cy={cy-3} r="3" fill={`url(#cherry-grad-${id})`}>
        <animate attributeName="cy" values={`${cy-3};${cy-4};${cy-3}`} dur={`${2+delay}s`} repeatCount="indefinite" begin={`${delay}s`} />
      </circle>
      <circle cx={cx-4} cy={cy-2} r="3" fill={`url(#cherry-grad-${id})`}>
        <animate attributeName="cy" values={`${cy-2};${cy-3};${cy-2}`} dur={`${2.2+delay}s`} repeatCount="indefinite" begin={`${delay+0.1}s`} />
      </circle>
      <circle cx={cx+2} cy={cy-4} r="0.8" fill="white" opacity="0.5" />
      <circle cx={cx-5} cy={cy-3} r="0.8" fill="white" opacity="0.5" />
    </g>
  );
}

function OrangeFruit({ cx, cy, id, color, highlight, delay = 0 }: FruitProps) {
  return (
    <g>
      <defs>
        <radialGradient id={`orange-grad-${id}`} cx="35%" cy="30%" r="65%">
          <stop offset="0%" stopColor={highlight} />
          <stop offset="100%" stopColor={color} />
        </radialGradient>
      </defs>
      <circle cx={cx} cy={cy} r="4.5" fill={`url(#orange-grad-${id})`}>
        <animate attributeName="cy" values={`${cy};${cy-1};${cy}`} dur={`${2+delay}s`} repeatCount="indefinite" begin={`${delay}s`} />
      </circle>
      <circle cx={cx-1.2} cy={cy-1.2} r="1.2" fill="white" opacity="0.3" />
      <ellipse cx={cx} cy={cy-5} rx="1.5" ry="1" fill="#4CAF50" />
    </g>
  );
}

function PearFruit({ cx, cy, id, color, highlight, delay = 0 }: FruitProps) {
  return (
    <g>
      <defs>
        <radialGradient id={`pear-grad-${id}`} cx="30%" cy="30%" r="65%">
          <stop offset="0%" stopColor={highlight} />
          <stop offset="100%" stopColor={color} />
        </radialGradient>
      </defs>
      <path 
        d={`M${cx} ${cy+3} Q${cx-4} ${cy+2} ${cx-3.5} ${cy-1} Q${cx-2} ${cy-4} ${cx} ${cy-5} Q${cx+2} ${cy-4} ${cx+3.5} ${cy-1} Q${cx+4} ${cy+2} ${cx} ${cy+3}`}
        fill={`url(#pear-grad-${id})`}
      >
        <animate attributeName="d" 
          values={`M${cx} ${cy+3} Q${cx-4} ${cy+2} ${cx-3.5} ${cy-1} Q${cx-2} ${cy-4} ${cx} ${cy-5} Q${cx+2} ${cy-4} ${cx+3.5} ${cy-1} Q${cx+4} ${cy+2} ${cx} ${cy+3};M${cx} ${cy+2} Q${cx-4} ${cy+1} ${cx-3.5} ${cy-2} Q${cx-2} ${cy-5} ${cx} ${cy-6} Q${cx+2} ${cy-5} ${cx+3.5} ${cy-2} Q${cx+4} ${cy+1} ${cx} ${cy+2};M${cx} ${cy+3} Q${cx-4} ${cy+2} ${cx-3.5} ${cy-1} Q${cx-2} ${cy-4} ${cx} ${cy-5} Q${cx+2} ${cy-4} ${cx+3.5} ${cy-1} Q${cx+4} ${cy+2} ${cx} ${cy+3}`} 
          dur={`${2+delay}s`} repeatCount="indefinite" begin={`${delay}s`} 
        />
      </path>
      <ellipse cx={cx-1} cy={cy-2} rx="1" ry="0.6" fill="white" opacity="0.3" />
      <rect x={cx-0.5} y={cy-7} width="1" height="2.5" rx="0.5" fill="#5D4037" />
    </g>
  );
}

function PeachFruit({ cx, cy, id, color, highlight, delay = 0 }: FruitProps) {
  return (
    <g>
      <defs>
        <radialGradient id={`peach-grad-${id}`} cx="25%" cy="25%" r="70%">
          <stop offset="0%" stopColor={highlight} />
          <stop offset="80%" stopColor={color} />
          <stop offset="100%" stopColor="#e57373" />
        </radialGradient>
      </defs>
      <ellipse cx={cx} cy={cy} rx="4" ry="4.2" fill={`url(#peach-grad-${id})`}>
        <animate attributeName="cy" values={`${cy};${cy-1};${cy}`} dur={`${2+delay}s`} repeatCount="indefinite" begin={`${delay}s`} />
      </ellipse>
      <path d={`M${cx} ${cy-4.2} L${cx} ${cy+1}`} stroke="#e57373" strokeWidth="0.3" opacity="0.4" />
      <ellipse cx={cx-1} cy={cy-1.5} rx="1.2" ry="0.8" fill="white" opacity="0.35" />
      <ellipse cx={cx+1.5} cy={cy-4.5} rx="2" ry="1" fill="#81C784" transform={`rotate(-20, ${cx+1.5}, ${cy-4.5})`} />
    </g>
  );
}

function LemonFruit({ cx, cy, id, color, highlight, delay = 0 }: FruitProps) {
  return (
    <g>
      <defs>
        <radialGradient id={`lemon-grad-${id}`} cx="30%" cy="30%" r="70%">
          <stop offset="0%" stopColor={highlight} />
          <stop offset="100%" stopColor={color} />
        </radialGradient>
      </defs>
      <ellipse cx={cx} cy={cy} rx="3" ry="4.5" fill={`url(#lemon-grad-${id})`} transform={`rotate(15, ${cx}, ${cy})`}>
        <animate attributeName="cy" values={`${cy};${cy-1};${cy}`} dur={`${2+delay}s`} repeatCount="indefinite" begin={`${delay}s`} />
      </ellipse>
      <ellipse cx={cx-0.8} cy={cy-1.5} rx="0.8" ry="1.2" fill="white" opacity="0.3" />
      <circle cx={cx+1} cy={cy-4} r="0.8" fill="#7CB342" />
    </g>
  );
}