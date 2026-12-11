import { View, div, svg } from "gpui-kit";
import { h_flex } from "gpui-base";
import { theme, settings, run, window, shared, setShared, layout } from "herdr";

const BRAND_TITLE = "Hive";
const BRAND_LOGO = "mods/hive-brand/logo.svg";
const SIDEBAR_RAIL_THRESHOLD = 160;
const SIDEBAR_DEFAULT_WIDTH = 268;

function findNode(node, id) {
  if (node?.id === id) return node;
  for (const child of node?.children ?? []) {
    const found = findNode(child, id);
    if (found) return found;
  }
  return null;
}

function isSidebarNarrow() {
  return (findNode(layout(), "sidebar")?.size?.px ?? Infinity) < SIDEBAR_RAIL_THRESHOLD;
}

function toggleSidebar() {
  const width = findNode(layout(), "sidebar")?.size?.px;
  const collapsed = (width ?? Infinity) < SIDEBAR_RAIL_THRESHOLD;
  if (!collapsed) setShared("sidebar.width", width);
  setShared("sidebar.collapsed", !collapsed);
  const railWidth = window()?.platform === "macos" ? 76 : 44;
  run("layout.resize", { id: "sidebar", px: collapsed ? (shared("sidebar.width") ?? SIDEBAR_DEFAULT_WIDTH) : railWidth });
}

export default class HiveBrand extends View {
  button(id, icon, action) {
    const t = theme();
    return div().id(id).size(26).flex_none().flex().items_center().justify_center().rounded(6).text_color(t.muted).hover(s => s.bg(t.hover).text_color(t.foreground))
      .on_mouse_down("left", (_e, cx) => cx.stop_propagation()).on_click(action).child(icon);
  }
  render() {
    const t = theme();
    const collapsed = isSidebarNarrow();
    const macos = window()?.platform === "macos";
    return h_flex().size_full().bg(t.chrome).pl(collapsed ? 6 : 14).pr(10).gap(4).items_center().text_size(13.5)
      .when(macos && !window()?.fullscreen && !collapsed, el => el.pl(76))
      .when(!collapsed, el => el.child(h_flex().flex_1().gap(8).items_center()
        .child(svg(BRAND_LOGO).size(20).flex_none().text_color(settings().dark ? "#c084fc" : "#882991"))
        .child(div().font_semibold().text_color(t.foreground).child(BRAND_TITLE))))
      .when(!collapsed, el => el.child(this.button("search", svg("mods/workspace-chrome/search.svg").size(15), () => run("mod.open", { name: "picker" }))))
      .when(!(collapsed && macos), el => el.child(this.button("sidebar-toggle", svg("mods/workspace-chrome/sidebar.svg").size(15), toggleSidebar)));
  }
}
