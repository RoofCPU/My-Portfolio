// Import fungsi loadGLTF dan loadVideo dari modul loader.js
import { loadGLTF, loadVideo, loadAudio } from "./libs/loader.js";

// Ruang nama THREE dari pustaka MINDAR.IMAGE
const THREE = window.MINDAR.IMAGE.THREE;

document.addEventListener("DOMContentLoaded", () => {

  const mindarThree = new window.MINDAR.IMAGE.MindARThree({
    container: document.body,
    imageTargetSrc: "./assets/targets/coinbox.mind",
  });

  const { renderer, scene, camera } = mindarThree;

  const light = new THREE.HemisphereLight(0xffffff, 0x444444, 1.2);
  scene.add(light);

  let mixer = null;
  const clock = new THREE.Clock();

  // ====================================================
  // TARGET 0 → AUDIO + MODEL
  // ====================================================
  const anchor0 = mindarThree.addAnchor(0);

  // Load 3D model properly
  loadGLTF("./assets/models/snowbox/snowbox.gltf").then((gltf) => {
    const modelScene = gltf.scene;
    modelScene.scale.set(0.2, 0.2, 0.2);
    modelScene.position.set(-0.57, -0.18, 0);

    mixer = new THREE.AnimationMixer(modelScene);

    gltf.animations.forEach((clip) => {
    const action = mixer.clipAction(clip);
    action.play();
  });

    anchor0.group.add(modelScene);
  });

  // Load audio
  const audio = new Audio("./assets/sounds/random.mp3");
  audio.preload = "auto";
  audio.loop = true;

  anchor0.onTargetFound = () => {
    console.log("Target 0 Found (Audio + Model)");
    audio.play();
  };

  anchor0.onTargetLost = () => {
    console.log("Target 0 Lost");
    audio.pause();
  };

  // ====================================================
  // TARGET 1 → VIDEO
  // ====================================================
  const videoAnchor = mindarThree.addAnchor(1);

  const video = document.createElement("video");
  video.src = "./assets/videos/coin.mp4";
  video.crossOrigin = "anonymous";
  video.preload = "auto";
  video.playsInline = true;
  video.loop = true;

  const videoTexture = new THREE.VideoTexture(video);

  const plane = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 0.6),
    new THREE.MeshBasicMaterial({ map: videoTexture })
  );

  videoAnchor.group.add(plane);

  videoAnchor.onTargetFound = () => {
    console.log("Video Target Found");
    video.play();
  };

  videoAnchor.onTargetLost = () => {
    console.log("Video Target Lost");
    video.pause();
  };

  // ====================================================
  // START AR
  // ====================================================
  mindarThree.start();

  renderer.setAnimationLoop(() => {
  const delta = clock.getDelta();

  if (mixer) mixer.update(delta);  

  renderer.render(scene, camera);
});

});
