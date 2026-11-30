import { EQUIPMENT_STYLE } from './equipment-style.ts';
import { ITEM_TOOLTIP_WIDTH } from './item-tooltip-width.ts';
import { styled, alpha } from '@mui/material/styles';

// Retain the readable near-opaque tooltip, badge backing and recessed slot treatment.
import { createElement } from 'react';
import { tooltipClasses } from '@mui/material';
import { GameTooltip, type GameTooltipProps } from './GameTooltip';

export const GearTooltipStyled = styled(
  ({ className, interactive = true, ...props }: GameTooltipProps) => {
    return createElement(GameTooltip, {
      ...props,
      interactive,
      classes: { popper: className },
    });
  },
)(({ theme }) => {
  return {
    [`& .${tooltipClasses.tooltip}`]: {
      backgroundColor: alpha(theme.palette.common.black, EQUIPMENT_STYLE.tooltipOpacity),
      width: ITEM_TOOLTIP_WIDTH,
      maxHeight: 'calc(100vh - 32px)',
      overflowY: 'auto',
      maxWidth: 'calc(100vw - 32px)',
      boxSizing: 'border-box',
      padding: theme.spacing(EQUIPMENT_STYLE.tooltipPadding),
    },
  };
});
