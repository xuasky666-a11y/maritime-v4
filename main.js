import {createApp} from "vue";
import App from "./App.vue";
import narrowCss from "./narrow-responsive.css?inline";
import "./fonts-embedded.css";
import "./style.css";
import "./redesign.css";
import "./motion.css";

const narrowStyle = document.createElement("style");
narrowStyle.id = "narrow-responsive-css";
narrowStyle.textContent = narrowCss;
document.head.appendChild(narrowStyle);

createApp(App).mount("#app")
