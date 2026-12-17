import type { GuideMeta } from "../tools/guides/src/types";
import principlesFoundation from "./foundations/principles/meta";
import layoutFoundation from "./foundations/layout/meta";
import responsiveFoundation from "./foundations/responsive/meta";
import contentFoundation from "./foundations/content/meta";
import navigationPattern from "./ui-patterns/navigation/meta";
import formsPattern from "./ui-patterns/forms/meta";
import dataTablesPattern from "./ui-patterns/data-tables/meta";
import loadingPattern from "./ui-patterns/loading/meta";
import savingPattern from "./ui-patterns/saving/meta";
import emptyStatesPattern from "./ui-patterns/empty-states/meta";
import notificationMessagingPattern from "./ui-patterns/notification-messaging/meta";
import overflowContentPattern from "./ui-patterns/overflow-content/meta";
import statusIndicatorsPattern from "./ui-patterns/status-indicators/meta";
import commonActionsPattern from "./ui-patterns/common-actions/meta";
import degradedExperiencesPattern from "./ui-patterns/degraded-experiences/meta";
import progressiveDisclosurePattern from "./ui-patterns/progressive-disclosure/meta";
import dataVisualizationPattern from "./ui-patterns/data-visualization/meta";
import createScenario from "./scenarios/create/meta";
import editScenario from "./scenarios/edit/meta";
import deleteScenario from "./scenarios/delete/meta";
import filterScenario from "./scenarios/filter/meta";
import searchScenario from "./scenarios/search/meta";
import viewScenario from "./scenarios/view/meta";
import signInScenario from "./scenarios/sign-in/meta";

/** Every guide's meta.ts, imported statically so loading stays synchronous (order comes from order.ts). */
export const guideMetas: GuideMeta[] = [principlesFoundation, layoutFoundation, responsiveFoundation, contentFoundation, navigationPattern, formsPattern, dataTablesPattern, commonActionsPattern, loadingPattern, savingPattern, emptyStatesPattern, overflowContentPattern, notificationMessagingPattern, statusIndicatorsPattern, degradedExperiencesPattern, progressiveDisclosurePattern, dataVisualizationPattern, createScenario, editScenario, deleteScenario, filterScenario, searchScenario, viewScenario, signInScenario];
