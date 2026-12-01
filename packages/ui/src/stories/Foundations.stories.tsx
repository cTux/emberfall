import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { GameUiProvider, GameWindow, VolumeControl, GAME_FONTS, type GameFont } from '../index';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  Divider,
  FormControlLabel,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
  useTheme,
} from '@mui/material';

const meta = { title: 'Foundations/Theme', tags: ['autodocs'] } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const WindowTransparency: Story = {
  render: function WindowTransparency() {
    // Match the game's starting transparency so the preview opens at 80% opacity.
    const [transparency, setTransparency] = useState(0.2);

    return (
      <GameUiProvider windowTransparency={transparency}>
        <GameWindow title='Window appearance' modal={false} onClose={() => {}}>
          <VolumeControl
            label='Window transparency'
            value={transparency}
            showValue
            onChange={setTransparency}
          />
        </GameWindow>
      </GameUiProvider>
    );
  },
};

export const Fonts: Story = {
  render: function Fonts() {
    const [font, setFont] = useState<GameFont>('Alegreya Sans');

    return (
      <GameUiProvider font={font}>
        <Stack spacing={2}>
          <TextField
            select
            label='Font'
            value={font}
            onChange={(event) => {
              return setFont(event.target.value as GameFont);
            }}
          >
            {Object.keys(GAME_FONTS).map((family) => {
              return (
                <MenuItem key={family} value={family}>
                  {family}
                </MenuItem>
              );
            })}
          </TextField>
          <Typography variant='h2'>Emberfall · Portal</Typography>
          {[10, 12, 14, 18].map((fontSize) => {
            return (
              <Typography key={fontSize} sx={{ fontSize }}>
                {fontSize}px · Wanderer · Health 180/240 · Damage 1,280 · Il1 O0 rn m
              </Typography>
            );
          })}
          <Button variant='contained'>Enter forest</Button>
        </Stack>
      </GameUiProvider>
    );
  },
};
export const Tokens: Story = {
  render: function Tokens() {
    const theme = useTheme();

    return (
      <Stack spacing={3}>
        <Typography variant='h1'>Emberfall UI</Typography>
        <Typography color='text.secondary'>
          Quiet forest surfaces. Warm ember actions. Readable parchment text.
        </Typography>
        <Stack direction='row' spacing={2} sx={{ flexWrap: 'wrap' }}>
          {(['primary', 'secondary', 'success', 'info', 'warning', 'error'] as const).map(
            (name) => {
              return (
                <Paper key={name} sx={{ p: 2 }}>
                  <Box sx={{ bgcolor: `${name}.main`, height: 48, mb: 1, borderRadius: 1 }} />
                  <Typography>{name}</Typography>
                  <Typography variant='caption'>{theme.palette[name].main}</Typography>
                </Paper>
              );
            },
          )}
        </Stack>
        <Typography variant='h2'>Section heading</Typography>
        <Typography variant='h3'>Panel heading</Typography>
        <Typography>Body copy · Alegreya Sans · 8px spacing scale · 5px corners</Typography>
        <Typography variant='caption'>
          Supporting text stays readable without decorative frames.
        </Typography>
      </Stack>
    );
  },
};
export const Controls: Story = {
  render: () => {
    return (
      <Stack spacing={3}>
        <Stack direction='row' spacing={1} sx={{ flexWrap: 'wrap' }}>
          <Button variant='contained'>Light the ember</Button>
          <Button variant='outlined'>Cancel</Button>
          <Button>Learn more</Button>
          <Button disabled>Unavailable</Button>
          <Button loading variant='contained'>
            Joining
          </Button>
        </Stack>
        <TextField
          label='Adventurer name'
          placeholder='Your name'
          helperText='Up to 24 characters'
        />
        <TextField label='World password' type='password' />
        <TextField label='Invalid world name' error helperText='Enter a world name' />
        <TextField select label='Render resolution' defaultValue='1'>
          <MenuItem value='0.75'>75% · Performance</MenuItem>
          <MenuItem value='1'>100% · Native</MenuItem>
          <MenuItem value='1.5'>150% · Supersampling</MenuItem>
        </TextField>
        <FormControlLabel label='Floating damage numbers' control={<Checkbox defaultChecked />} />
        <Divider />
        <Stack direction='row' spacing={1}>
          <Chip label='Easy' />
          <Chip label='Host' variant='outlined' />
        </Stack>
        <Alert severity='error'>Unable to join this world. Check its password.</Alert>
        <Alert severity='info'>Worlds fade when the last adventurer leaves.</Alert>
        <Alert severity='success'>Your party is ready.</Alert>
        <Alert severity='warning'>Connection interrupted. Reconnecting…</Alert>
      </Stack>
    );
  },
};
