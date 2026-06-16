import { useState } from 'react';
import {
  Box,
  Paper,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Badge,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid2 as Grid,
  IconButton,
  Typography,
  Button,
  Chip,
  Divider,
} from '@mui/material';
import { Delete, Agriculture, Close, Spa, WaterDrop, Check } from '@mui/icons-material';
import { TreeSlot as TreeSlotType, FruitType, FRUIT_TREES, FRUIT_TYPE_VALUES } from '@/types/orchard';
import AnimatedTree from './animated-tree';

interface PlantingOption {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  price: number;
  color: string;
}

const PLANTING_OPTIONS: PlantingOption[] = [
  { 
    id: 'fertilizer', 
    name: 'Удобрення', 
    description: '+20% швидкість росту',
    icon: <Spa fontSize="small" />,
    price: 10,
    color: '#8fbc8f',
  },
  { 
    id: 'water', 
    name: 'Посилений полив', 
    description: '+15% врожайність',
    icon: <WaterDrop fontSize="small" />,
    price: 8,
    color: '#64b5f6',
  },
];

interface TreeSlotProps {
  slot: TreeSlotType;
  onPlant: (treeType: FruitType, extraCost?: number) => void | Promise<void>;
  onRemove: () => void | Promise<void>;
  onHarvest: () => void | Promise<number>;
}

export default function TreeSlot({ slot, onPlant, onRemove, onHarvest }: TreeSlotProps) {
  const [plantDialogOpen, setPlantDialogOpen] = useState(false);
  const [treeMenuAnchor, setTreeMenuAnchor] = useState<null | HTMLElement>(null);
  const [selectedTreeType, setSelectedTreeType] = useState<FruitType | null>(null);
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);

  const handleSlotClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (tree) {
      setTreeMenuAnchor(event.currentTarget);
    } else {
      setPlantDialogOpen(true);
    }
  };

  const handleClose = () => {
    setPlantDialogOpen(false);
    setTreeMenuAnchor(null);
    setSelectedTreeType(null);
    setSelectedOptions([]);
    setConfirmDialogOpen(false);
  };

  const handleSelectTree = (type: FruitType) => {
    setSelectedTreeType(type);
    setPlantDialogOpen(false);
    setConfirmDialogOpen(true);
  };
  
  const handleToggleOption = (optionId: string) => {
    setSelectedOptions(prev => 
      prev.includes(optionId) 
        ? prev.filter(id => id !== optionId)
        : [...prev, optionId]
    );
  };
  
  const getTotalCost = () => {
    return selectedOptions.reduce((sum, optId) => {
      const opt = PLANTING_OPTIONS.find(o => o.id === optId);
      return sum + (opt?.price || 0);
    }, 0);
  };

  const handleConfirmPlant = async () => {
    if (selectedTreeType) {
      const extraCost = getTotalCost();
      await onPlant(selectedTreeType, extraCost);
      handleClose();
    }
  };

  const handleHarvest = () => {
    onHarvest();
    handleClose();
  };

  const handleRemove = () => {
    onRemove();
    handleClose();
  };

  const tree = slot.tree;
  const treeInfo = tree ? FRUIT_TREES[tree.type] : null;
  const growthStage = tree?.growthStage || 'Seed';
  const isFruiting = growthStage === 'Fruiting';

  return (
    <>
      <Paper
        elevation={0}
        onClick={handleSlotClick}
        sx={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 0,
          bgcolor: tree ? 'rgba(139, 115, 85, 0.12)' : 'transparent',
          border: '1px solid',
          borderColor: 'rgba(139, 115, 85, 0.2)',
          transition: 'all 0.2s ease',
          cursor: 'pointer',
          position: 'relative',
          overflow: 'hidden',
          '&:hover': {
            bgcolor: tree ? 'rgba(139, 115, 85, 0.2)' : 'rgba(139, 115, 85, 0.1)',
          },
        }}
      >
        {tree && treeInfo ? (
          <Badge
            badgeContent={isFruiting && tree.fruitsProduced > 0 ? tree.fruitsProduced : null}
            color="warning"
            max={99}
            anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
            sx={{
              width: '100%',
              height: '100%',
              '& .MuiBadge-badge': {
                fontSize: '0.65rem',
                fontWeight: 'bold',
                bgcolor: '#f57c00',
                color: 'white',
                minWidth: 20,
                height: 20,
                borderRadius: 10,
                top: 8,
                right: 8,
                border: '2px solid white',
                boxShadow: '0 1px 4px rgba(0,0,0,0.3)',
              },
            }}
          >
            <Box sx={{ 
              width: '100%', 
              height: '100%', 
              p: 0.5,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
            }}>
              <AnimatedTree
                type={tree.type}
                stage={growthStage}
                fruitsCount={tree.fruitsProduced}
              />
            </Box>
          </Badge>
        ) : (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: 0.35,
              transition: 'opacity 0.2s',
              width: '100%',
              height: '100%',
              '&:hover': { opacity: 0.6 },
            }}
          >
            <Typography
              sx={{
                fontSize: { xs: '2rem', sm: '2.5rem', md: '3rem' },
                color: 'rgba(90, 60, 30, 0.5)',
                fontWeight: 300,
              }}
            >
              +
            </Typography>
          </Box>
        )}
      </Paper>

      {/* Step 1: Select tree type */}
      <Dialog
        open={plantDialogOpen}
        onClose={handleClose}
        PaperProps={{
          sx: {
            borderRadius: 4,
            minWidth: { xs: 300, sm: 420 },
            bgcolor: '#faf8f5',
          },
        }}
      >
        <DialogTitle
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            bgcolor: 'primary.main',
            color: 'white',
            py: 2,
          }}
        >
          <Typography variant="h6" component="span" sx={{ fontWeight: 600 }}>
            Крок 1: Оберіть дерево
          </Typography>
          <IconButton onClick={handleClose} size="small" sx={{ color: 'white' }}>
            <Close />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ pt: 3, pb: 3 }}>
          <Grid container spacing={2}>
            {FRUIT_TYPE_VALUES.map((type) => {
              const info = FRUIT_TREES[type];
              return (
              <Grid key={type} size={{ xs: 6, sm: 4 }}>
                <Paper
                  elevation={0}
                  onClick={() => handleSelectTree(type)}
                  sx={{
                    p: 2.5,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 1,
                    cursor: 'pointer',
                    borderRadius: 3,
                    bgcolor: 'rgba(143, 188, 143, 0.1)',
                    border: '2px solid transparent',
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      bgcolor: 'rgba(143, 188, 143, 0.2)',
                      borderColor: 'primary.main',
                      transform: 'scale(1.05)',
                    },
                  }}
                >
<Box sx={{ width: 64, height: 64 }}>
                    <AnimatedTree
                      type={type}
                      stage="Fruiting"
                      fruitsCount={3}
                    />
                  </Box>
                  <Typography
                    variant="body2"
                    sx={{ fontWeight: 500, color: 'text.primary' }}
                  >
                    {info.name}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    🕐 {info.fruitingMinutes} хв
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    🔄 {info.regenMinutes} хв
                  </Typography>
                </Paper>
              </Grid>
              );
            })}
          </Grid>
        </DialogContent>
      </Dialog>
      
      {/* Step 2: Select planting options */}
      <Dialog
        open={confirmDialogOpen}
        onClose={handleClose}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 4,
            bgcolor: '#faf8f5',
          },
        }}
      >
        {selectedTreeType && (() => {
          const treeInfo = FRUIT_TREES[selectedTreeType];
          const totalCost = getTotalCost();
          
          return (
            <>
              <Box sx={{ 
                background: `linear-gradient(135deg, ${treeInfo.color}30 0%, ${treeInfo.color}10 100%)`,
                p: 3,
                display: 'flex',
                alignItems: 'center',
                gap: 2,
              }}>
                <Box
                  sx={{
                    width: 72,
                    height: 72,
                    borderRadius: 3,
                    bgcolor: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: `0 4px 16px ${treeInfo.color}40`,
                  }}
                >
                  <AnimatedTree
                    type={selectedTreeType}
                    stage="Fruiting"
                    fruitsCount={3}
                  />
                </Box>
                <Box>
                  <Typography variant="h5" fontWeight={700}>
                    {treeInfo.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Крок 2: Додаткові опції
                  </Typography>
                </Box>
              </Box>
              
              <DialogContent sx={{ pt: 2 }}>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  Оберіть додаткові покращення (необов&apos;язково):
                </Typography>
                
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, mt: 2 }}>
                  {PLANTING_OPTIONS.map((option) => {
                    const isSelected = selectedOptions.includes(option.id);
                    return (
                      <Paper
                        key={option.id}
                        elevation={0}
                        onClick={() => handleToggleOption(option.id)}
                        sx={{
                          p: 2,
                          cursor: 'pointer',
                          borderRadius: 2,
                          border: '2px solid',
                          borderColor: isSelected ? option.color : 'divider',
                          bgcolor: isSelected ? `${option.color}15` : 'background.paper',
                          transition: 'all 0.2s ease',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 2,
                          '&:hover': {
                            borderColor: option.color,
                            bgcolor: `${option.color}10`,
                          },
                        }}
                      >
                        <Box
                          sx={{
                            width: 40,
                            height: 40,
                            borderRadius: 2,
                            bgcolor: isSelected ? option.color : `${option.color}30`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: isSelected ? 'white' : option.color,
                            transition: 'all 0.2s ease',
                          }}
                        >
                          {isSelected ? <Check fontSize="small" /> : option.icon}
                        </Box>
                        <Box sx={{ flex: 1 }}>
                          <Typography variant="body1" fontWeight={600}>
                            {option.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {option.description}
                          </Typography>
                        </Box>
                        <Chip
                          size="small"
                          label={`${option.price} мон.`}
                          sx={{
                            bgcolor: isSelected ? option.color : 'action.hover',
                            color: isSelected ? 'white' : 'text.secondary',
                            fontWeight: 600,
                          }}
                        />
                      </Paper>
                    );
                  })}
                </Box>
                
                {totalCost > 0 && (
                  <Box sx={{ 
                    mt: 3, 
                    p: 2, 
                    bgcolor: 'rgba(245, 166, 35, 0.1)', 
                    borderRadius: 2,
                    border: '1px solid rgba(245, 166, 35, 0.3)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}>
                    <Typography variant="body2" color="text.secondary">
                      Вартість покращень:
                    </Typography>
                    <Typography variant="h6" fontWeight={700} sx={{ color: '#b8860b' }}>
                      {totalCost} монет
                    </Typography>
                  </Box>
                )}
              </DialogContent>
              
              <Divider />
              
              <DialogActions sx={{ p: 2, justifyContent: 'space-between' }}>
                <Button 
                  onClick={() => {
                    setConfirmDialogOpen(false);
                    setPlantDialogOpen(true);
                  }}
                  sx={{ borderRadius: 2 }}
                >
                  Назад
                </Button>
                <Button 
                  variant="contained" 
                  onClick={handleConfirmPlant}
                  startIcon={<Spa />}
                  sx={{ 
                    borderRadius: 2, 
                    px: 3,
                    bgcolor: treeInfo.color,
                    '&:hover': {
                      bgcolor: treeInfo.color,
                      filter: 'brightness(0.9)',
                    },
                  }}
                >
                  Посадити {treeInfo.name.toLowerCase()}
                </Button>
              </DialogActions>
            </>
          );
        })()}
      </Dialog>

      <Menu
        anchorEl={treeMenuAnchor}
        open={Boolean(treeMenuAnchor)}
        onClose={handleClose}
        PaperProps={{
          sx: {
            minWidth: 180,
            borderRadius: 2,
          },
        }}
      >
        {tree && isFruiting && (
          <MenuItem onClick={handleHarvest}>
            <ListItemIcon>
              <Agriculture sx={{ color: 'warning.dark' }} />
            </ListItemIcon>
            <ListItemText primary="Зібрати плоди" />
          </MenuItem>
        )}
        <MenuItem onClick={handleRemove} sx={{ color: 'error.main' }}>
          <ListItemIcon>
            <Delete color="error" />
          </ListItemIcon>
          <ListItemText primary="Видалити дерево" />
        </MenuItem>
      </Menu>
    </>
  );
}