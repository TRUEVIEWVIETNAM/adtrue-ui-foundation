import type { ComponentMeta } from "../registry/types";
import chatMeta from "./chat/meta";
import composerMeta from "./composer/meta";
import conversationListMeta from "./conversation-list/meta";
import feedbackMeta from "./feedback/meta";
import suggestionsMeta from "./suggestions/meta";
import proposalMeta from "./proposal/meta";
import fileCardMeta from "./file-card/meta";
import attachmentMeta from "./attachment/meta";
import toolCallMeta from "./tool-call/meta";
import codeBlockMeta from "./code-block/meta";
import proseMeta from "./prose/meta";
import messageMeta from "./message/meta";
import authLayoutMeta from "./auth-layout/meta";
import chartMeta from "./chart/meta";
import fileUploadMeta from "./file-upload/meta";
import dateRangePickerMeta from "./date-range-picker/meta";
import timePickerMeta from "./time-picker/meta";
import datePickerMeta from "./date-picker/meta";
import multiSelectMeta from "./multi-select/meta";
import comboboxMeta from "./combobox/meta";
import commandPaletteMeta from "./command-palette/meta";
import treeMeta from "./tree/meta";
import stepperMeta from "./stepper/meta";
import paginationMeta from "./pagination/meta";
import segmentedMeta from "./segmented/meta";
import bottomNavMeta from "./bottom-nav/meta";
import radioCardMeta from "./radio-card/meta";
import checkboxCardMeta from "./checkbox-card/meta";
import tabsMeta from "./tabs/meta";
import toastMeta from "./toast/meta";
import drawerMeta from "./drawer/meta";
import confirmMeta from "./confirm/meta";
import dialogMeta from "./dialog/meta";
import tooltipMeta from "./tooltip/meta";
import popoverMeta from "./popover/meta";
import dropdownMenuMeta from "./dropdown-menu/meta";
import errorPageMeta from "./error-page/meta";
import emptyStateMeta from "./empty-state/meta";
import skeletonMeta from "./skeleton/meta";
import spinnerMeta from "./spinner/meta";
import progressMeta from "./progress/meta";
import alertMeta from "./alert/meta";
import tableMeta from "./table/meta";
import mediaThumbMeta from "./media-thumb/meta";
import timelineMeta from "./timeline/meta";
import avatarMeta from "./avatar/meta";
import tagMeta from "./tag/meta";
import statusDotMeta from "./status-dot/meta";
import badgeMeta from "./badge/meta";
import descriptionListMeta from "./description-list/meta";
import listMeta from "./list/meta";
import statStripMeta from "./stat-strip/meta";
import cardMeta from "./card/meta";
import dividerMeta from "./divider/meta";
import appShellMeta from "./app-shell/meta";
import sidebarMeta from "./sidebar/meta";
import topbarMeta from "./topbar/meta";
import colorSchemeMeta from "./color-scheme/meta";
import breadcrumbMeta from "./breadcrumb/meta";
import pageHeaderMeta from "./page-header/meta";
import containerMeta from "./container/meta";
import gridMeta from "./grid/meta";
import stackMeta from "./stack/meta";
import buttonMeta from "./button/meta";
import iconButtonMeta from "./icon-button/meta";
import buttonGroupMeta from "./button-group/meta";
import inputMeta from "./input/meta";
import textareaMeta from "./textarea/meta";
import selectMeta from "./select/meta";
import checkboxMeta from "./checkbox/meta";
import radioMeta from "./radio/meta";
import switchMeta from "./switch/meta";
import sliderMeta from "./slider/meta";
import formFieldMeta from "./form-field/meta";
import searchMeta from "./search/meta";
import numberInputMeta from "./number-input/meta";
import passwordInputMeta from "./password-input/meta";
import pinInputMeta from "./pin-input/meta";
import tagsInputMeta from "./tags-input/meta";
import chipMeta from "./chip/meta";
import fieldsetMeta from "./fieldset/meta";
import rangeSliderMeta from "./range-slider/meta";
import dateTimePickerMeta from "./date-time-picker/meta";
import monthPickerMeta from "./month-picker/meta";
import accordionMeta from "./accordion/meta";
import indicatorMeta from "./indicator/meta";
import themeIconMeta from "./theme-icon/meta";
import ringProgressMeta from "./ring-progress/meta";
import kbdMeta from "./kbd/meta";
import linkMeta from "./link/meta";
import textMeta from "./text/meta";
import inlineLoadingMeta from "./inline-loading/meta";
import resultMeta from "./result/meta";
import toggletipMeta from "./toggletip/meta";
import popconfirmMeta from "./popconfirm/meta";
import inlineEditMeta from "./inline-edit/meta";
import transferMeta from "./transfer/meta";
import treeSelectMeta from "./tree-select/meta";
import cascaderMeta from "./cascader/meta";
import splitterMeta from "./splitter/meta";
import backToTopMeta from "./back-to-top/meta";
import aiLabelMeta from "./ai-label/meta";
import imagePreviewMeta from "./image-preview/meta";
import eventCalendarMeta from "./event-calendar/meta";
import colorPickerMeta from "./color-picker/meta";
import mentionsMeta from "./mentions/meta";
import skipLinkMeta from "./skip-link/meta";
import formActionsMeta from "./form-actions/meta";
import metricMeta from "./metric/meta";
import quickFilterMeta from "./quick-filter/meta";
import sectionNavMeta from "./section-nav/meta";
import swatchMeta from "./swatch/meta";
import presetMeta from "./preset/meta";
import dragHandleMeta from "./drag-handle/meta";
import scheduleMeta from "./schedule/meta";
import spoilerMeta from "./spoiler/meta";
import hoverCardMeta from "./hover-card/meta";
import loadingOverlayMeta from "./loading-overlay/meta";
import notificationMeta from "./notification/meta";

/** Order = order in adtrue.css. */
export const components: ComponentMeta[] = [
  dividerMeta,
  appShellMeta,
  sidebarMeta,
  topbarMeta,
  colorSchemeMeta,
  breadcrumbMeta,
  pageHeaderMeta,
  containerMeta,
  gridMeta,
  stackMeta,
  buttonMeta,
  iconButtonMeta,
  buttonGroupMeta,
  inputMeta,
  textareaMeta,
  selectMeta,
  checkboxMeta,
  radioMeta,
  switchMeta,
  sliderMeta,
  formFieldMeta,
  searchMeta,
  numberInputMeta,
  passwordInputMeta,
  pinInputMeta,
  tagsInputMeta,
  chipMeta,
  fieldsetMeta,
  rangeSliderMeta,
  dateTimePickerMeta,
  monthPickerMeta,
  accordionMeta,
  indicatorMeta,
  themeIconMeta,
  ringProgressMeta,
  kbdMeta,
  linkMeta,
  textMeta,
  inlineLoadingMeta,
  resultMeta,
  toggletipMeta,
  popconfirmMeta,
  inlineEditMeta,
  transferMeta,
  treeSelectMeta,
  cascaderMeta,
  splitterMeta,
  backToTopMeta,
  aiLabelMeta,
  imagePreviewMeta,
  eventCalendarMeta,
  colorPickerMeta,
  mentionsMeta,
  skipLinkMeta,
  formActionsMeta,
  metricMeta,
  quickFilterMeta,
  sectionNavMeta,
  swatchMeta,
  presetMeta,
  dragHandleMeta,
  scheduleMeta,
  spoilerMeta,
  hoverCardMeta,
  loadingOverlayMeta,
  notificationMeta,
  cardMeta,
  statStripMeta,
  listMeta,
  descriptionListMeta,
  badgeMeta,
  statusDotMeta,
  tagMeta,
  avatarMeta,
  timelineMeta,
  mediaThumbMeta,
  tableMeta,
  alertMeta,
  progressMeta,
  spinnerMeta,
  skeletonMeta,
  emptyStateMeta,
  errorPageMeta,
  dropdownMenuMeta,
  popoverMeta,
  tooltipMeta,
  dialogMeta,
  confirmMeta,
  drawerMeta,
  toastMeta,
  tabsMeta,
  segmentedMeta,
  bottomNavMeta,
  radioCardMeta,
  checkboxCardMeta,
  paginationMeta,
  stepperMeta,
  treeMeta,
  commandPaletteMeta,
  comboboxMeta,
  multiSelectMeta,
  datePickerMeta,
  timePickerMeta,
  dateRangePickerMeta,
  fileUploadMeta,
  chartMeta,
  authLayoutMeta,
  messageMeta,
  proseMeta,
  codeBlockMeta,
  toolCallMeta,
  attachmentMeta,
  fileCardMeta,
  proposalMeta,
  suggestionsMeta,
  feedbackMeta,
  conversationListMeta,
  composerMeta,
  chatMeta,
];
