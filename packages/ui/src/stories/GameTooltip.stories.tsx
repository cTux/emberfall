import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button, Stack } from '@mui/material';
import { GameTooltip } from '../index';

const meta = {
  title: 'Components/GameTooltip',
  component: GameTooltip,
} satisfies Meta<typeof GameTooltip>;
export default meta;

export const AdjacentSources: StoryObj = {
  render() {
    return (
      <Stack direction='row' spacing={1}>
        <GameTooltip describeChild title='Inspect equipment and carry items.'>
          <Button>Inventory</Button>
        </GameTooltip>
        <GameTooltip describeChild title='Learn talents and assign abilities.'>
          <Button>Talents</Button>
        </GameTooltip>
      </Stack>
    );
  },
};
