export interface VolumeControlProps {
  label: string;
  value: number;
  disabled?: boolean;
  showValue?: boolean;
  onChange: (value: number) => void;
}
