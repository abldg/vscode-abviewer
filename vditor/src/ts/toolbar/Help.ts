import {getEventName} from "../util/compatibility";
import {MenuItem} from "./MenuItem";

export class Help extends MenuItem {
    constructor(vditor: IVditor, menuItem: IMenuItem) {
        super(vditor, menuItem);

        const btn = this.element.children[0] as HTMLElement;
        btn.setAttribute("aria-label", "About");
        btn.textContent = "?";
        btn.style.fontWeight = "600";
        btn.style.lineHeight = "1";

        btn.addEventListener(getEventName(), (event) => {
            event.preventDefault();
            if (vditor.options.onAboutOpen) {
                vditor.options.onAboutOpen();
            }
        });
    }
}
