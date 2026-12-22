/**
 * Every icon in the app. Solar Icons by 480 Design (CC BY 4.0), https://solar-icons.dev
 *
 * Import icons one file at a time, as below. The package index pulls in all 10,000.
 */
import { CalendarIcon } from '@solar-icons/react-native/linear/calendar';
import { CardIcon } from '@solar-icons/react-native/linear/card';
import { AltArrowLeftIcon } from '@solar-icons/react-native/linear/alt-arrow-left';
import { GraphUpIcon } from '@solar-icons/react-native/linear/graph-up';
import { Home2Icon } from '@solar-icons/react-native/linear/home-2';
import { TargetIcon } from '@solar-icons/react-native/linear/target';
import { AddIcon } from '@solar-icons/react-native/linear/add';
import { AltArrowRightIcon } from '@solar-icons/react-native/linear/alt-arrow-right';
import { ArrowLeftIcon } from '@solar-icons/react-native/linear/arrow-left';
import { CloseIcon } from '@solar-icons/react-native/linear/close';
import { CheckIcon } from '@solar-icons/react-native/linear/check';
import { PenIcon } from '@solar-icons/react-native/linear/pen';
import { TrashBinTrashIcon } from '@solar-icons/react-native/linear/trash-bin-trash';
import { MinimalisticMagnifierIcon } from '@solar-icons/react-native/linear/minimalistic-magnifier';
import { DangerTriangleIcon } from '@solar-icons/react-native/linear/danger-triangle';
import { UserCircleIcon } from '@solar-icons/react-native/linear/user-circle';
import { LightbulbIcon } from '@solar-icons/react-native/linear/lightbulb';
import { InboxLineIcon } from '@solar-icons/react-native/linear/inbox-line';
import { ForkKnifeIcon } from '@solar-icons/react-native/linear/fork-knife';
import { BusIcon } from '@solar-icons/react-native/linear/bus';
import { GamepadIcon } from '@solar-icons/react-native/linear/gamepad';
import { PillIcon } from '@solar-icons/react-native/linear/pill';
import { Book2Icon } from '@solar-icons/react-native/linear/book-2';
import { CartLarge2Icon } from '@solar-icons/react-native/linear/cart-large-2';
import { CaseMinimalisticIcon } from '@solar-icons/react-native/linear/case-minimalistic';
import { GasStationIcon } from '@solar-icons/react-native/linear/gas-station';
import { BillListIcon } from '@solar-icons/react-native/linear/bill-list';
import { MoneyBagIcon } from '@solar-icons/react-native/linear/money-bag';
import { LaptopMinimalisticIcon } from '@solar-icons/react-native/linear/laptop-minimalistic';
import { GiftIcon } from '@solar-icons/react-native/linear/gift';
import { BoxMinimalisticIcon } from '@solar-icons/react-native/linear/box-minimalistic';
import { CloudStormIcon } from '@solar-icons/react-native/linear/cloud-storm';
import { CloudIcon } from '@solar-icons/react-native/linear/cloud';
import { CloudSunIcon } from '@solar-icons/react-native/linear/cloud-sun';
import { Sun2Icon } from '@solar-icons/react-native/linear/sun-2';
import { SuitcaseIcon } from '@solar-icons/react-native/linear/suitcase';
import { LaptopIcon } from '@solar-icons/react-native/linear/laptop';
import { SmartphoneIcon } from '@solar-icons/react-native/linear/smartphone';
import { CarIcon } from '@solar-icons/react-native/linear/car';
import { SquareAcademicCapIcon } from '@solar-icons/react-native/linear/square-academic-cap';
import { CameraIcon } from '@solar-icons/react-native/linear/camera';
import { DiamondIcon } from '@solar-icons/react-native/linear/diamond';
import { ShieldCheckIcon } from '@solar-icons/react-native/linear/shield-check';
import { Home2Icon as Home2Bold } from '@solar-icons/react-native/bold/home-2';
import { CardIcon as CardBold } from '@solar-icons/react-native/bold/card';
import { GraphUpIcon as GraphUpBold } from '@solar-icons/react-native/bold/graph-up';
import { TargetIcon as TargetBold } from '@solar-icons/react-native/bold/target';

const LINEAR = {
  home: Home2Icon,
  target: TargetIcon,
  plus: AddIcon,
  chevron: AltArrowRightIcon,
  back: ArrowLeftIcon,
  close: CloseIcon,
  check: CheckIcon,
  edit: PenIcon,
  trash: TrashBinTrashIcon,
  search: MinimalisticMagnifierIcon,
  warning: DangerTriangleIcon,
  person: UserCircleIcon,
  insight: LightbulbIcon,
  inbox: InboxLineIcon,
  food: ForkKnifeIcon,
  transport: BusIcon,
  leisure: GamepadIcon,
  health: PillIcon,
  learning: Book2Icon,
  groceries: CartLarge2Icon,
  salary: CaseMinimalisticIcon,
  fuel: GasStationIcon,
  bills: BillListIcon,
  savings: MoneyBagIcon,
  freelance: LaptopMinimalisticIcon,
  gift: GiftIcon,
  other: BoxMinimalisticIcon,
  rough: CloudStormIcon,
  okay: CloudIcon,
  good: CloudSunIcon,
  great: Sun2Icon,
  trip: SuitcaseIcon,
  laptop: LaptopIcon,
  phone: SmartphoneIcon,
  car: CarIcon,
  study: SquareAcademicCapIcon,
  camera: CameraIcon,
  ring: DiamondIcon,
  safety: ShieldCheckIcon,
  housing: Home2Icon,
  card: CardIcon,
  chart: GraphUpIcon,
  previous: AltArrowLeftIcon,
  calendar: CalendarIcon,
};

/** Solid versions, for the selected tab. */
const BOLD: Partial<Record<IconName, typeof Home2Icon>> = {
  home: Home2Bold,
  card: CardBold,
  chart: GraphUpBold,
  target: TargetBold,
};

export type IconName = keyof typeof LINEAR;

interface IconProps {
  /** An icon name or a category id. Unknown category ids show the "other" box. */
  name: IconName | (string & {});
  color: string;
  size?: number;
  filled?: boolean;
}

export default function Icon({ name, color, size = 22, filled = false }: IconProps) {
  const known: IconName = name in LINEAR ? (name as IconName) : 'other';
  const Glyph = (filled && BOLD[known]) || LINEAR[known];
  return <Glyph size={size} color={color} strokeWidth={1.6} />;
}
