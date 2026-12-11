# 舊 token 對照表（HK-03）

來源：`react/src/tokens.css` 的 350 個 CSS 變數（四種模式），於 2026-12-11 一次性抽取；之後以 `kit/tokens/base.tokens.json` 為權威，不再與 React 連動。

規則：React 元件 CSS 或程式實際引用的保留；屬於基礎尺度（間距、字級、行高、字重、圓角、時間、曲線）的保留完整尺度；四種模式下值都相同、只是把同一用途切細的變數合併成一個 token 或推導值（別名）；其餘刪除。只描述 JS 行為時機的時間（tooltip 延遲、長按門檻、toast 停留）屬於宿主責任，一併刪除。

統計：刪除 209、保留 99、合併為推導值 31、合併 11；新的公開 token 共 132 個（其中元件參數 46 個）。

執行期推導：React 在 JS 中依主題計算的三個值改為 token。`color.onBrand` 依 brand 亮度在 onDark／onLight 之間擇一，四種模式的結果直接寫入；`opacity.iconWash` 依表面亮度在焦點疊色與選取疊色之間擇一，以淺色、深色兩個別名表示；`shadow.relief`（微立體陰影）依表面明暗取兩組值。

字型：React 把字型名稱與後備清單拆成兩個變數，現在合併成一個字型堆疊。等寬堆疊原為「IBM Plex Mono, Noto Sans TC, IBM Plex Mono, Consolas…」，合併時去掉重複的 IBM Plex Mono，實際套用的字型不變。

值比對：保留與合併的 140 個舊變數（含執行期推導值），在淺色、深色、極暗、半透明四個內建設計包解析後，與 React 原值逐一比對共 544 組，差異 0（字型堆疊除外，理由同上）。

色彩值以 DTCG 2025.10 色彩物件儲存（`colorSpace`、`components`、`alpha`、`hex`）；手寫設計包也可以直接寫 `#rrggbb` 或 `#rrggbbaa` 字串。

## 舊主題轉換

`styles/themes/` 的 12 套主題（微立體、立體、現代極簡、開發精準、量化終端、資料筆記、創作畫布、瑞士粗獷、企業清晰、臨床平靜、賽博霓虹、空間玻璃）各取淺色與深色兩種模式，以本表的對應把舊變數值換成新 token，只寫入與基準不同的值，產生 `kit/themes/<family>-<light|dark>.kallopis.json`。推導值（別名）只在主題的值與推導結果不同時才寫成固定值。現代極簡改用 Inter 為介面字型。舊主題的 `*.surface.css` 只描述舊展示網站的版面（例如 `.showcase-split-card`），不屬於元件外觀，不轉換。極暗與半透明模式只保留在 Kallopis 預設主題。

## 變數對照

| 舊變數 | 去向 | 新變數或理由 |
| --- | --- | --- |
| `--klp-colors-accent` | 刪除 | React 元件未引用 |
| `--klp-colors-accentSoft` | 刪除 | React 元件未引用 |
| `--klp-colors-app` | 保留 | `--klp-color-app` |
| `--klp-colors-border` | 保留 | `--klp-color-border` |
| `--klp-colors-borderStrong` | 刪除 | React 元件未引用 |
| `--klp-colors-brand` | 保留 | `--klp-color-brand` |
| `--klp-colors-component` | 保留 | `--klp-color-component` |
| `--klp-colors-danger` | 保留 | `--klp-color-danger` |
| `--klp-colors-divider` | 保留 | `--klp-color-divider` |
| `--klp-colors-faintOnBackground` | 刪除 | React 元件未引用 |
| `--klp-colors-guide` | 刪除 | React 元件未引用 |
| `--klp-colors-info` | 保留 | `--klp-color-info` |
| `--klp-colors-interaction` | 合併為推導值 | `--klp-color-interaction` |
| `--klp-colors-interactionSoft` | 保留 | `--klp-color-interaction-soft` |
| `--klp-colors-modalScrim` | 刪除 | React 元件未引用 |
| `--klp-colors-mutedOnDarkBackground` | 刪除 | React 元件未引用 |
| `--klp-colors-mutedOnLightBackground` | 刪除 | React 元件未引用 |
| `--klp-colors-onDarkBackground` | 合併 | `--klp-color-on-brand` |
| `--klp-colors-onLightBackground` | 合併 | `--klp-color-on-brand` |
| `--klp-colors-onStatus` | 刪除 | React 元件未引用 |
| `--klp-colors-overlay` | 合併為推導值 | `--klp-color-overlay` |
| `--klp-colors-pagePattern` | 刪除 | React 元件未引用 |
| `--klp-colors-stageSurface` | 保留 | `--klp-color-stage` |
| `--klp-colors-success` | 保留 | `--klp-color-success` |
| `--klp-colors-surface` | 保留 | `--klp-color-surface` |
| `--klp-colors-surfaceInset` | 保留 | `--klp-color-surface-inset` |
| `--klp-colors-surfaceMuted` | 保留 | `--klp-color-surface-muted` |
| `--klp-colors-surfaceRaised` | 保留 | `--klp-color-surface-raised` |
| `--klp-colors-text` | 保留 | `--klp-color-text` |
| `--klp-colors-textFaint` | 保留 | `--klp-color-text-faint` |
| `--klp-colors-textMuted` | 保留 | `--klp-color-text-muted` |
| `--klp-colors-transparent` | 刪除 | React 元件未引用 |
| `--klp-colors-warning` | 保留 | `--klp-color-warning` |
| `--klp-components-badgePaddingX` | 保留 | `--klp-badge-padding-x` |
| `--klp-components-badgeRadius` | 合併為推導值 | `--klp-badge-radius` |
| `--klp-components-buttonBorderWidth` | 保留 | `--klp-button-border-width` |
| `--klp-components-buttonHeight` | 保留 | `--klp-button-height` |
| `--klp-components-buttonPaddingX` | 合併為推導值 | `--klp-button-padding-x` |
| `--klp-components-buttonPaddingY` | 刪除 | React 元件未引用 |
| `--klp-components-buttonRadius` | 合併為推導值 | `--klp-button-radius` |
| `--klp-components-cardPadding` | 合併為推導值 | `--klp-card-padding` |
| `--klp-components-cardRadius` | 合併為推導值 | `--klp-card-radius` |
| `--klp-components-fieldBorderWidth` | 保留 | `--klp-field-border-width` |
| `--klp-components-fieldHeight` | 保留 | `--klp-field-height` |
| `--klp-components-fieldPaddingX` | 合併為推導值 | `--klp-field-padding-x` |
| `--klp-components-fieldRadius` | 合併為推導值 | `--klp-field-radius` |
| `--klp-components-menuItemHeight` | 保留 | `--klp-menu-item-height` |
| `--klp-components-menuPadding` | 合併為推導值 | `--klp-menu-padding` |
| `--klp-components-menuRadius` | 合併為推導值 | `--klp-menu-radius` |
| `--klp-dataVisualization-axis` | 刪除 | React 元件未引用 |
| `--klp-dataVisualization-crosshair` | 刪除 | React 元件未引用 |
| `--klp-dataVisualization-grid` | 刪除 | React 元件未引用 |
| `--klp-dataVisualization-gridStrong` | 刪除 | React 元件未引用 |
| `--klp-dataVisualization-label` | 刪除 | React 元件未引用 |
| `--klp-dataVisualization-marketDown` | 刪除 | React 元件未引用 |
| `--klp-dataVisualization-marketDownWash` | 刪除 | React 元件未引用 |
| `--klp-dataVisualization-marketFlat` | 刪除 | React 元件未引用 |
| `--klp-dataVisualization-marketUp` | 刪除 | React 元件未引用 |
| `--klp-dataVisualization-marketUpWash` | 刪除 | React 元件未引用 |
| `--klp-dataVisualization-plotBackground` | 刪除 | React 元件未引用 |
| `--klp-dataVisualization-series` | 刪除 | React 元件未引用 |
| `--klp-dataVisualization-seriesWash` | 刪除 | React 元件未引用 |
| `--klp-dataVisualization-value` | 刪除 | React 元件未引用 |
| `--klp-geometry-control-buttonHeight` | 合併 | `--klp-button-height` |
| `--klp-geometry-control-buttonHeightLarge` | 保留 | `--klp-button-height-lg` |
| `--klp-geometry-control-buttonHeightSmall` | 保留 | `--klp-button-height-sm` |
| `--klp-geometry-control-buttonHeightXLarge` | 保留 | `--klp-button-height-xl` |
| `--klp-geometry-control-buttonHeightXSmall` | 保留 | `--klp-button-height-xs` |
| `--klp-geometry-control-colorPickerCursorRadius` | 刪除 | React 元件未引用 |
| `--klp-geometry-control-colorPlaneExtent` | 刪除 | React 元件未引用 |
| `--klp-geometry-control-fieldHeight` | 刪除 | React 元件未引用 |
| `--klp-geometry-control-fileExplorerRowHeightAdjustment` | 保留 | `--klp-file-explorer-row-adjust` |
| `--klp-geometry-control-pageBackgroundHitRadius` | 刪除 | React 元件未引用 |
| `--klp-geometry-control-presenceMarkerExtent` | 刪除 | React 元件未引用 |
| `--klp-geometry-control-scrollbarThickness` | 刪除 | React 元件未引用 |
| `--klp-geometry-control-segmentedDenseContentInset` | 刪除 | React 元件未引用 |
| `--klp-geometry-control-segmentedDenseHeight` | 刪除 | React 元件未引用 |
| `--klp-geometry-control-segmentedDenseInset` | 刪除 | React 元件未引用 |
| `--klp-geometry-control-segmentedDenseItemHeight` | 刪除 | React 元件未引用 |
| `--klp-geometry-control-segmentedProgressHeight` | 刪除 | React 元件未引用 |
| `--klp-geometry-control-selectionControl` | 保留 | `--klp-choice-size` |
| `--klp-geometry-control-selectionIcon` | 刪除 | React 元件未引用 |
| `--klp-geometry-control-selectionIndicatorInset` | 刪除 | React 元件未引用 |
| `--klp-geometry-control-sliderTrackHeight` | 刪除 | React 元件未引用 |
| `--klp-geometry-control-slidingSelectionHeight` | 刪除 | React 元件未引用 |
| `--klp-geometry-control-slidingSelectionIndicatorHeight` | 刪除 | React 元件未引用 |
| `--klp-geometry-control-slidingSelectionPadding` | 刪除 | React 元件未引用 |
| `--klp-geometry-control-slidingSelectionSegmentWidth` | 刪除 | React 元件未引用 |
| `--klp-geometry-control-swatchExtent` | 刪除 | React 元件未引用 |
| `--klp-geometry-control-switchThumb` | 刪除 | React 元件未引用 |
| `--klp-geometry-control-switchTrackHeight` | 刪除 | React 元件未引用 |
| `--klp-geometry-control-switchTrackWidth` | 刪除 | React 元件未引用 |
| `--klp-geometry-control-textFieldIndicatorHeightFactor` | 刪除 | React 元件未引用 |
| `--klp-geometry-control-textFieldLineHeightFactor` | 刪除 | React 元件未引用 |
| `--klp-geometry-control-textFieldMaxLines` | 刪除 | React 元件未引用 |
| `--klp-geometry-control-textFieldMinLines` | 刪除 | React 元件未引用 |
| `--klp-geometry-control-toggleHeight` | 保留 | `--klp-switch-height` |
| `--klp-geometry-control-toggleInset` | 刪除 | React 元件未引用 |
| `--klp-geometry-control-toggleThumb` | 刪除 | React 元件未引用 |
| `--klp-geometry-control-toggleWidth` | 保留 | `--klp-switch-width` |
| `--klp-geometry-data-codeActionButtonSize` | 刪除 | React 元件未引用 |
| `--klp-geometry-data-codeBodyPaddingX` | 刪除 | React 元件未引用 |
| `--klp-geometry-data-codeCollapsedHeight` | 刪除 | React 元件未引用 |
| `--klp-geometry-data-codeDisclosureSize` | 刪除 | React 元件未引用 |
| `--klp-geometry-data-codeHeaderHeight` | 刪除 | React 元件未引用 |
| `--klp-geometry-data-codeHeaderPaddingX` | 刪除 | React 元件未引用 |
| `--klp-geometry-data-codeLineNumberWidth` | 刪除 | React 元件未引用 |
| `--klp-geometry-data-codeMaximumHeight` | 刪除 | React 元件未引用 |
| `--klp-geometry-data-codeTerminalDot` | 刪除 | React 元件未引用 |
| `--klp-geometry-data-codeTerminalDotGap` | 刪除 | React 元件未引用 |
| `--klp-geometry-data-codeWrappedLineWidth` | 刪除 | React 元件未引用 |
| `--klp-geometry-data-dateGridCellHeight` | 刪除 | React 元件未引用 |
| `--klp-geometry-data-filePreviewHeight` | 刪除 | React 元件未引用 |
| `--klp-geometry-data-keyValueLabelWidthCompact` | 刪除 | React 元件未引用 |
| `--klp-geometry-data-keyValueLabelWidthStandard` | 刪除 | React 元件未引用 |
| `--klp-geometry-data-placeholderActionPaddingY` | 刪除 | React 元件未引用 |
| `--klp-geometry-data-placeholderContentPaddingY` | 刪除 | React 元件未引用 |
| `--klp-geometry-data-placeholderDetailMaximumWidth` | 刪除 | React 元件未引用 |
| `--klp-geometry-data-placeholderHatchBand` | 刪除 | React 元件未引用 |
| `--klp-geometry-data-placeholderHatchGap` | 刪除 | React 元件未引用 |
| `--klp-geometry-data-placeholderLabelTracking` | 刪除 | React 元件未引用 |
| `--klp-geometry-data-placeholderMinimumHeight` | 刪除 | React 元件未引用 |
| `--klp-geometry-data-previewCardCompactHeight` | 刪除 | React 元件未引用 |
| `--klp-geometry-data-previewCardLargeHeight` | 刪除 | React 元件未引用 |
| `--klp-geometry-data-previewCardStandardHeight` | 刪除 | React 元件未引用 |
| `--klp-geometry-data-progressIndeterminateFraction` | 刪除 | React 元件未引用 |
| `--klp-geometry-data-spinnerCornerFactor` | 刪除 | React 元件未引用 |
| `--klp-geometry-data-spinnerOrbitFactor` | 刪除 | React 元件未引用 |
| `--klp-geometry-data-spinnerSquareFactor` | 刪除 | React 元件未引用 |
| `--klp-geometry-data-stepperLabelWidth` | 刪除 | React 元件未引用 |
| `--klp-geometry-data-stepperMarkerSize` | 刪除 | React 元件未引用 |
| `--klp-geometry-layout-commandMenuWidth` | 保留 | `--klp-command-menu-width` |
| `--klp-geometry-layout-dialogMaximumWidth` | 保留 | `--klp-command-palette-width` |
| `--klp-geometry-layout-disclosureIconSize` | 刪除 | React 元件未引用 |
| `--klp-geometry-layout-drawerHeight` | 刪除 | React 元件未引用 |
| `--klp-geometry-layout-drawerWidth` | 刪除 | React 元件未引用 |
| `--klp-geometry-layout-inlineNoticeBreakpoint` | 刪除 | React 元件未引用 |
| `--klp-geometry-layout-menuHeaderHeight` | 刪除 | React 元件未引用 |
| `--klp-geometry-layout-menuItemHeight` | 刪除 | React 元件未引用 |
| `--klp-geometry-layout-menuWidth` | 刪除 | React 元件未引用 |
| `--klp-geometry-layout-overlayViewportInset` | 合併為推導值 | `--klp-app-layout-panel-inset` |
| `--klp-geometry-layout-primaryPaneBreakpoint` | 刪除 | React 元件未引用 |
| `--klp-geometry-layout-primaryPaneContentBreakpoint` | 刪除 | React 元件未引用 |
| `--klp-geometry-layout-primaryPaneWidth` | 保留 | `--klp-frame-sidebar-width` |
| `--klp-geometry-layout-railDropTargetExtent` | 合併為推導值 | `--klp-dock-drop-target` |
| `--klp-geometry-layout-resizeHandleExtent` | 合併為推導值 | `--klp-dock-handle` |
| `--klp-geometry-layout-responsivePaneBreakpoint` | 刪除 | React 元件未引用 |
| `--klp-geometry-layout-secondaryPaneBreakpoint` | 刪除 | React 元件未引用 |
| `--klp-geometry-layout-secondaryPaneWidth` | 刪除 | React 元件未引用 |
| `--klp-geometry-layout-settingsContentMaximumWidth` | 刪除 | React 元件未引用 |
| `--klp-geometry-layout-settingsDialogMaximumHeight` | 刪除 | React 元件未引用 |
| `--klp-geometry-layout-settingsDialogMaximumWidth` | 刪除 | React 元件未引用 |
| `--klp-geometry-layout-settingsNavigationMaximumWidth` | 刪除 | React 元件未引用 |
| `--klp-geometry-layout-settingsNavigationMinimumWidth` | 刪除 | React 元件未引用 |
| `--klp-geometry-layout-settingsNavigationWidth` | 刪除 | React 元件未引用 |
| `--klp-geometry-layout-settingsPaneGap` | 刪除 | React 元件未引用 |
| `--klp-geometry-layout-statusBarBreakpoint` | 刪除 | React 元件未引用 |
| `--klp-geometry-layout-themePreviewTileWidth` | 刪除 | React 元件未引用 |
| `--klp-geometry-layout-toastMaximumWidth` | 刪除 | React 元件未引用 |
| `--klp-geometry-layout-tooltipOffsetX` | 刪除 | React 元件未引用 |
| `--klp-geometry-layout-treeLeadingGap` | 合併為推導值 | `--klp-tree-leading-gap` |
| `--klp-geometry-layout-windowAppIconSize` | 刪除 | React 元件未引用 |
| `--klp-geometry-layout-windowHeaderControlSize` | 保留 | `--klp-app-layout-window-control-size` |
| `--klp-geometry-layout-windowHeaderHeight` | 刪除 | React 元件未引用 |
| `--klp-geometry-layout-windowIdentityGap` | 刪除 | React 元件未引用 |
| `--klp-geometry-optical-menuIconOffsetY` | 保留 | `--klp-menu-icon-offset-y` |
| `--klp-geometry-optical-monoBaselineOffsetY` | 刪除 | React 元件未引用 |
| `--klp-geometry-optical-railBadgeInset` | 刪除 | React 元件未引用 |
| `--klp-geometry-optical-statusIconOffsetY` | 刪除 | React 元件未引用 |
| `--klp-geometry-optical-uiBaselineOffsetY` | 刪除 | React 元件未引用 |
| `--klp-motion-emphasized` | 保留 | `--klp-easing-emphasized` |
| `--klp-motion-longPressThreshold` | 刪除 | React 元件未引用 |
| `--klp-motion-overlayEnter` | 保留 | `--klp-duration-overlay-enter` |
| `--klp-motion-overlayExit` | 保留 | `--klp-duration-overlay-exit` |
| `--klp-motion-spinnerCycle` | 保留 | `--klp-duration-spinner` |
| `--klp-motion-standard` | 保留 | `--klp-easing-standard` |
| `--klp-motion-stateTransition` | 保留 | `--klp-duration-state` |
| `--klp-motion-styleTransition` | 刪除 | React 元件未引用 |
| `--klp-motion-themeTransition` | 刪除 | React 元件未引用 |
| `--klp-motion-toastDwell` | 刪除 | React 元件未引用 |
| `--klp-motion-tooltipDelay` | 刪除 | React 元件未引用 |
| `--klp-motion-tooltipDwell` | 刪除 | React 元件未引用 |
| `--klp-shape-card` | 保留 | `--klp-radius-card` |
| `--klp-shape-control` | 保留 | `--klp-radius-control` |
| `--klp-shape-controlInner` | 刪除 | React 元件未引用 |
| `--klp-shape-dashedGap` | 刪除 | React 元件未引用 |
| `--klp-shape-dashedLength` | 刪除 | React 元件未引用 |
| `--klp-shape-dashedOpacity` | 刪除 | React 元件未引用 |
| `--klp-shape-hairline` | 保留 | `--klp-border-hairline` |
| `--klp-shape-none` | 保留 | `--klp-radius-none` |
| `--klp-shape-panel` | 保留 | `--klp-radius-panel` |
| `--klp-shape-pill` | 合併為推導值 | `--klp-radius-pill` |
| `--klp-shape-sm` | 保留 | `--klp-radius-sm` |
| `--klp-shape-stroke` | 保留 | `--klp-border-stroke` |
| `--klp-shape-toggleTrack` | 刪除 | React 元件未引用 |
| `--klp-spacing-actionGap` | 合併為推導值 | `--klp-space-gap` |
| `--klp-spacing-appFrameInset` | 刪除 | React 元件未引用 |
| `--klp-spacing-avatarSmall` | 保留 | `--klp-avatar-size` |
| `--klp-spacing-base` | 刪除 | React 元件未引用 |
| `--klp-spacing-calendarContentCell` | 刪除 | React 元件未引用 |
| `--klp-spacing-chromeGap` | 刪除 | React 元件未引用 |
| `--klp-spacing-chromeHeader` | 保留 | `--klp-app-layout-header-height` |
| `--klp-spacing-chromePanelInset` | 合併為推導值 | `--klp-app-layout-panel-inset` |
| `--klp-spacing-chromeRail` | 刪除 | React 元件未引用 |
| `--klp-spacing-chromeStatusBar` | 刪除 | React 元件未引用 |
| `--klp-spacing-chromeTab` | 保留 | `--klp-dock-tab-height` |
| `--klp-spacing-chromeToolbarGap` | 刪除 | React 元件未引用 |
| `--klp-spacing-comfortable` | 合併 | `--klp-space-6` |
| `--klp-spacing-containerPadding` | 刪除 | React 元件未引用 |
| `--klp-spacing-contentInlineGap` | 合併為推導值 | `--klp-space-gap` |
| `--klp-spacing-contentInset` | 合併為推導值 | `--klp-space-inset` |
| `--klp-spacing-contentStackGap` | 合併為推導值 | `--klp-space-gap` |
| `--klp-spacing-controlContentGap` | 合併為推導值 | `--klp-space-gap` |
| `--klp-spacing-controlHeight` | 刪除 | React 元件未引用 |
| `--klp-spacing-controlHeightLarge` | 刪除 | React 元件未引用 |
| `--klp-spacing-controlHeightSmall` | 刪除 | React 元件未引用 |
| `--klp-spacing-controlHeightXLarge` | 刪除 | React 元件未引用 |
| `--klp-spacing-controlHeightXSmall` | 保留 | `--klp-file-explorer-row-height` |
| `--klp-spacing-controlInset` | 合併為推導值 | `--klp-space-inset` |
| `--klp-spacing-controlPaddingX` | 刪除 | React 元件未引用 |
| `--klp-spacing-controlPaddingXLarge` | 合併為推導值 | `--klp-button-padding-lg` |
| `--klp-spacing-controlPaddingXSmall` | 合併為推導值 | `--klp-button-padding-sm` |
| `--klp-spacing-controlPaddingXXLarge` | 合併為推導值 | `--klp-button-padding-xl` |
| `--klp-spacing-controlPaddingY` | 合併為推導值 | `--klp-space-inset` |
| `--klp-spacing-dockMargin` | 合併為推導值 | `--klp-dock-margin` |
| `--klp-spacing-gridTileWidth` | 刪除 | React 元件未引用 |
| `--klp-spacing-groupGap` | 刪除 | React 元件未引用 |
| `--klp-spacing-gutterMarker` | 刪除 | React 元件未引用 |
| `--klp-spacing-gutterNumber` | 刪除 | React 元件未引用 |
| `--klp-spacing-hairline` | 刪除 | React 元件未引用 |
| `--klp-spacing-icon` | 刪除 | React 元件未引用 |
| `--klp-spacing-iconBase` | 保留 | `--klp-size-icon` |
| `--klp-spacing-iconButton` | 保留 | `--klp-icon-button-size` |
| `--klp-spacing-iconGlyph` | 刪除 | React 元件未引用 |
| `--klp-spacing-iconLarge` | 刪除 | React 元件未引用 |
| `--klp-spacing-iconMedium` | 刪除 | React 元件未引用 |
| `--klp-spacing-iconMicro` | 刪除 | React 元件未引用 |
| `--klp-spacing-iconSmall` | 保留 | `--klp-size-icon-sm` |
| `--klp-spacing-iconTiny` | 刪除 | React 元件未引用 |
| `--klp-spacing-indicatorDot` | 刪除 | React 元件未引用 |
| `--klp-spacing-indicatorDotLarge` | 刪除 | React 元件未引用 |
| `--klp-spacing-itemGap` | 刪除 | React 元件未引用 |
| `--klp-spacing-loose` | 合併 | `--klp-space-8` |
| `--klp-spacing-micro` | 刪除 | React 元件未引用 |
| `--klp-spacing-navigationItemInset` | 合併為推導值 | `--klp-space-inset` |
| `--klp-spacing-navigationRailInset` | 刪除 | React 元件未引用 |
| `--klp-spacing-navigationRailItemGap` | 刪除 | React 元件未引用 |
| `--klp-spacing-navigationSectionGap` | 刪除 | React 元件未引用 |
| `--klp-spacing-noticeIconSlot` | 刪除 | React 元件未引用 |
| `--klp-spacing-overlayContentInset` | 刪除 | React 元件未引用 |
| `--klp-spacing-overlayHeadingGap` | 刪除 | React 元件未引用 |
| `--klp-spacing-overlayItemGap` | 合併為推導值 | `--klp-space-gap` |
| `--klp-spacing-page` | 刪除 | React 元件未引用 |
| `--klp-spacing-pageLarge` | 刪除 | React 元件未引用 |
| `--klp-spacing-progressTrack` | 刪除 | React 元件未引用 |
| `--klp-spacing-railItem` | 刪除 | React 元件未引用 |
| `--klp-spacing-section` | 刪除 | React 元件未引用 |
| `--klp-spacing-sectionLarge` | 刪除 | React 元件未引用 |
| `--klp-spacing-skeletonLine` | 刪除 | React 元件未引用 |
| `--klp-spacing-space0_5` | 保留 | `--klp-space-0_5` |
| `--klp-spacing-space1` | 保留 | `--klp-space-1` |
| `--klp-spacing-space12` | 保留 | `--klp-space-12` |
| `--klp-spacing-space16` | 保留 | `--klp-space-16` |
| `--klp-spacing-space2` | 保留 | `--klp-space-2` |
| `--klp-spacing-space24` | 保留 | `--klp-space-24` |
| `--klp-spacing-space3` | 保留 | `--klp-space-3` |
| `--klp-spacing-space4` | 保留 | `--klp-space-4` |
| `--klp-spacing-space6` | 保留 | `--klp-space-6` |
| `--klp-spacing-space8` | 保留 | `--klp-space-8` |
| `--klp-spacing-tight` | 合併 | `--klp-space-1` |
| `--klp-spacing-toastIconSlot` | 刪除 | React 元件未引用 |
| `--klp-spacing-windowHeaderMargin` | 刪除 | React 元件未引用 |
| `--klp-surface-accentSoftOpacityDark` | 刪除 | React 元件未引用 |
| `--klp-surface-accentSoftOpacityLight` | 刪除 | React 元件未引用 |
| `--klp-surface-backdropBlurSigma` | 刪除 | React 元件未引用 |
| `--klp-surface-contactBlur` | 刪除 | React 元件未引用 |
| `--klp-surface-contactOffsetY` | 刪除 | React 元件未引用 |
| `--klp-surface-contactShadowOpacity` | 刪除 | React 元件未引用 |
| `--klp-surface-diffFillOpacity` | 刪除 | React 元件未引用 |
| `--klp-surface-dragOpacity` | 保留 | `--klp-opacity-drag` |
| `--klp-surface-dragSourceOpacity` | 保留 | `--klp-opacity-drag-source` |
| `--klp-surface-focusWashOpacity` | 保留 | `--klp-opacity-focus-wash` |
| `--klp-surface-frostedOpacity` | 刪除 | React 元件未引用 |
| `--klp-surface-frostedVeilOpacity` | 刪除 | React 元件未引用 |
| `--klp-surface-gridLineOpacity` | 刪除 | React 元件未引用 |
| `--klp-surface-invalidFillOpacity` | 保留 | `--klp-opacity-invalid-fill` |
| `--klp-surface-listStatusOpacity` | 刪除 | React 元件未引用 |
| `--klp-surface-listStatusSelectedOpacity` | 刪除 | React 元件未引用 |
| `--klp-surface-overlayBlur` | 刪除 | React 元件未引用 |
| `--klp-surface-overlayOffsetY` | 刪除 | React 元件未引用 |
| `--klp-surface-overlayShadowColor` | 保留 | `--klp-color-shadow` |
| `--klp-surface-overlayShadowOpacity` | 保留 | `--klp-opacity-overlay-shadow` |
| `--klp-surface-overlaySpread` | 刪除 | React 元件未引用 |
| `--klp-surface-pressProgressOpacity` | 刪除 | React 元件未引用 |
| `--klp-surface-scrimOpacity` | 保留 | `--klp-opacity-scrim` |
| `--klp-surface-selectionWashOpacity` | 保留 | `--klp-opacity-selection-wash` |
| `--klp-surface-separation` | 刪除 | React 元件未引用 |
| `--klp-surface-statusFillOpacity` | 保留 | `--klp-opacity-status-fill` |
| `--klp-surface-statusRowOpacity` | 刪除 | React 元件未引用 |
| `--klp-surface-statusRowOpacityDark` | 刪除 | React 元件未引用 |
| `--klp-surface-statusRowSelectedOpacity` | 刪除 | React 元件未引用 |
| `--klp-surface-statusRowSelectedOpacityDark` | 刪除 | React 元件未引用 |
| `--klp-surface-themePreviewDisabledOpacity` | 刪除 | React 元件未引用 |
| `--klp-surface-veilOpacity` | 刪除 | React 元件未引用 |
| `--klp-surface-windowPaneOpacityDark` | 刪除 | React 元件未引用 |
| `--klp-surface-windowPaneOpacityLight` | 刪除 | React 元件未引用 |
| `--klp-typography-body` | 保留 | `--klp-font-size-body` |
| `--klp-typography-bodyFamily` | 刪除 | React 元件未引用 |
| `--klp-typography-bodyLeading` | 保留 | `--klp-font-leading-body` |
| `--klp-typography-bold` | 保留 | `--klp-font-weight-bold` |
| `--klp-typography-caption` | 保留 | `--klp-font-size-caption` |
| `--klp-typography-captionLeading` | 保留 | `--klp-font-leading-caption` |
| `--klp-typography-codeFamily` | 合併 | `--klp-font-family-mono` |
| `--klp-typography-codeLeading` | 保留 | `--klp-font-leading-code` |
| `--klp-typography-display` | 保留 | `--klp-font-size-display` |
| `--klp-typography-displayLeading` | 保留 | `--klp-font-leading-display` |
| `--klp-typography-displayTracking` | 刪除 | React 元件未引用 |
| `--klp-typography-extraBold` | 刪除 | React 元件未引用 |
| `--klp-typography-h1` | 保留 | `--klp-font-size-h1` |
| `--klp-typography-h1Leading` | 保留 | `--klp-font-leading-h1` |
| `--klp-typography-h2` | 保留 | `--klp-font-size-h2` |
| `--klp-typography-h2Leading` | 保留 | `--klp-font-leading-h2` |
| `--klp-typography-h3` | 保留 | `--klp-font-size-h3` |
| `--klp-typography-h3Leading` | 保留 | `--klp-font-leading-h3` |
| `--klp-typography-h4` | 保留 | `--klp-font-size-h4` |
| `--klp-typography-h4Leading` | 保留 | `--klp-font-leading-h4` |
| `--klp-typography-heading` | 刪除 | React 元件未引用 |
| `--klp-typography-headingLeading` | 刪除 | React 元件未引用 |
| `--klp-typography-headingSmall` | 刪除 | React 元件未引用 |
| `--klp-typography-label` | 刪除 | React 元件未引用 |
| `--klp-typography-labelLeading` | 合併為推導值 | `--klp-font-leading-label` |
| `--klp-typography-labelTracking` | 刪除 | React 元件未引用 |
| `--klp-typography-lead` | 保留 | `--klp-font-size-lead` |
| `--klp-typography-leadLeading` | 保留 | `--klp-font-leading-lead` |
| `--klp-typography-medium` | 刪除 | React 元件未引用 |
| `--klp-typography-micro` | 保留 | `--klp-font-size-micro` |
| `--klp-typography-microLeading` | 保留 | `--klp-font-leading-micro` |
| `--klp-typography-monoFallback` | 合併 | `--klp-font-family-mono` |
| `--klp-typography-monoFamily` | 合併 | `--klp-font-family-mono` |
| `--klp-typography-readingLeading` | 刪除 | React 元件未引用 |
| `--klp-typography-regular` | 保留 | `--klp-font-weight-regular` |
| `--klp-typography-sansFallback` | 合併 | `--klp-font-family-ui` |
| `--klp-typography-sansFamily` | 刪除 | React 元件未引用 |
| `--klp-typography-section` | 刪除 | React 元件未引用 |
| `--klp-typography-semiBold` | 保留 | `--klp-font-weight-semi-bold` |
| `--klp-typography-strong` | 刪除 | React 元件未引用 |
| `--klp-typography-sub` | 保留 | `--klp-font-size-sub` |
| `--klp-typography-subLeading` | 刪除 | React 元件未引用 |
| `--klp-typography-title` | 刪除 | React 元件未引用 |
| `--klp-typography-uiFamily` | 合併 | `--klp-font-family-ui` |
