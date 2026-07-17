import { OrbitLabApp } from "./App.js";

const canvas = document.getElementById("spaceCanvas");
const loadingScreen = document.getElementById("loadingScreen");
const loadingMessage = document.getElementById("loadingMessage");
const loadingPercent = document.getElementById("loadingPercent");
const loadingBar = document.getElementById("loadingBar");

try {
  if (!(canvas instanceof HTMLCanvasElement)) {
    throw new Error("OrbitLab could not find the simulation canvas.");
  }

  const app = new OrbitLabApp(canvas);
  app.start();
  window.orbitLab = app;
} catch (error) {
  console.error("OrbitLab startup failed:", error);

  if (loadingScreen) {
    loadingScreen.classList.remove("hidden");
    loadingScreen.classList.add("startup-error");
  }
  if (loadingMessage) {
    loadingMessage.textContent =
      "OrbitLab could not start its WebGL renderer. Open the project through Live Server, enable hardware acceleration, and use an updated Edge, Chrome, or Firefox browser.";
  }
  if (loadingPercent) loadingPercent.textContent = "STARTUP ERROR";
  if (loadingBar) loadingBar.style.width = "100%";
}
