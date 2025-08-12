// Scene with HDRI lighting but invisible background

function initSceneWithHDRI() {
  try {
    if (loadingDiv.parentNode) {
      container.removeChild(loadingDiv);
    }

    console.log("Initializing scene with HDRI lighting...");

    // Scene setup with HDRI support

    var scene = new THREE.Scene();

    var camera = new THREE.PerspectiveCamera(75, 900 / 600, 0.1, 1000);

    camera.position.set(5, 5, 5);

    camera.lookAt(0, 0, 0);

    var renderer = new THREE.WebGLRenderer({ antialias: true });

    renderer.setSize(900, 600);

    renderer.shadowMap.enabled = true;

    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    renderer.outputEncoding = THREE.sRGBEncoding;

    renderer.toneMapping = THREE.ACESFilmicToneMapping;

    renderer.toneMappingExposure = 1.0;

    // Set solid background color - this will STAY visible

    scene.background = new THREE.Color(0x222222);

    container.appendChild(renderer.domElement);

    // Add click-away-to-close functionality

    function setupClickAwayToClose() {
      // Prevent clicks inside the 3D window from bubbling up

      container.addEventListener("click", function (event) {
        event.stopPropagation();
      });

      // Listen for clicks outside the container

      document.addEventListener("click", function (event) {
        // Check if the click was outside the container

        if (!container.contains(event.target)) {
          console.log("Click detected outside 3D window - closing...");

          closeThreeJSWindow();
        }
      });

      // Also close on Escape key

      document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
          console.log("Escape key pressed - closing 3D window...");

          closeThreeJSWindow();
        }
      });
    }

    function closeThreeJSWindow() {
      // Smooth fade out animation

      container.style.transition = "opacity 0.3s ease-out";

      container.style.opacity = "0";

      setTimeout(function () {
        // Remove the entire container

        if (container.parentNode) {
          container.parentNode.removeChild(container);
        }

        // Clean up global references

        window.batteryModel = null;

        window.batteryControls = null;

        // Update Storyline variable

        try {
          var player = GetPlayer();

          player.SetVar("ThreeJSWindowClosed", true);

          player.SetVar("LastAction", "window_closed");
        } catch (e) {
          console.log("Storyline not available");
        }

        console.log("3D window closed and cleaned up");
      }, 300); // Match the fade transition time
    }

    // Initialize the click-away functionality

    setupClickAwayToClose();

    // Load EXR HDRI for lighting only

    var exrLoader = new THREE.EXRLoader();

    // Your autoshop HDRI from GitHub (converted to raw URL)

    var hdriUrl =
      "https://raw.githubusercontent.com/btyre9/Storyline_Three.js/main/autoshop_01_4k.exr";

    console.log("Loading your autoshop EXR HDRI from:", hdriUrl);

    exrLoader.load(
      hdriUrl,

      function (texture) {
        console.log("HDRI loaded successfully!");

        texture.mapping = THREE.EquirectangularReflectionMapping;

        // CRITICAL: Only set environment, NOT background

        scene.environment = texture;

        // scene.background stays as the solid color we set above

        console.log(
          "HDRI applied for lighting only - background remains solid"
        );

        // Add success indicator

        var hdriDiv = document.createElement("div");

        hdriDiv.innerHTML = "✓ HDRI lighting active (background hidden)";

        hdriDiv.style.cssText = `

                    position: absolute;

                    top: 10px;

                    right: 10px;

                    color: cyan;

                    background: rgba(0,0,0,0.8);

                    padding: 5px;

                    font-size: 11px;

                `;

        container.appendChild(hdriDiv);
      },

      function (progress) {
        var percent =
          progress.total > 0
            ? ((progress.loaded / progress.total) * 100).toFixed(1)
            : 0;

        console.log("HDRI loading progress: " + percent + "%");
      },

      function (error) {
        console.error("HDRI loading failed:", error);

        // Fall back to standard lighting

        setupStandardLighting();

        var errorDiv = document.createElement("div");

        errorDiv.innerHTML = "⚠ HDRI failed - using standard lighting";

        errorDiv.style.cssText = `

                    position: absolute;

                    top: 10px;

                    right: 10px;

                    color: orange;

                    background: rgba(0,0,0,0.8);

                    padding: 5px;

                    font-size: 11px;

                `;

        container.appendChild(errorDiv);
      }
    );

    function setupStandardLighting() {
      // Fallback lighting if HDRI fails

      var ambientLight = new THREE.AmbientLight(0xffffff, 0.4);

      scene.add(ambientLight);

      var mainLight = new THREE.DirectionalLight(0xffffff, 0.8);

      mainLight.position.set(10, 10, 5);

      mainLight.castShadow = true;

      mainLight.shadow.mapSize.width = 2048;

      mainLight.shadow.mapSize.height = 2048;

      scene.add(mainLight);

      var fillLight = new THREE.DirectionalLight(0xffffff, 0.3);

      fillLight.position.set(-5, 5, -5);

      scene.add(fillLight);
    }

    // Add subtle ground plane

    var planeGeometry = new THREE.PlaneGeometry(10, 10);

    var planeMaterial = new THREE.MeshLambertMaterial({
      color: 0x444444,

      transparent: true,

      opacity: 0.3,
    });

    var plane = new THREE.Mesh(planeGeometry, planeMaterial);

    plane.rotation.x = -Math.PI / 2;

    plane.position.y = -2;

    plane.receiveShadow = true;

    scene.add(plane);

    // Load battery model with HDRI-enhanced materials

    loadBatteryModelWithHDRI();

    function loadBatteryModelWithHDRI() {
      var loader = new THREE.GLTFLoader();

      var modelUrl =
        "https://raw.githubusercontent.com/btyre9/Storyline_Three.js/main/Macan_Battery_Body.glb";

      console.log("Loading battery model for HDRI scene...");

      loader.load(
        modelUrl,

        function (gltf) {
          console.log("Battery model loaded for HDRI scene!");

          var model = gltf.scene;

          // Calculate bounding box

          var box = new THREE.Box3().setFromObject(model);

          var size = box.getSize(new THREE.Vector3());

          var center = box.getCenter(new THREE.Vector3());

          // Auto-scale

          var maxDimension = Math.max(size.x, size.y, size.z);

          var scale = maxDimension > 0 ? 3 / maxDimension : 1;

          model.scale.set(scale, scale, scale);

          // Center the model

          model.position.copy(center).negate().multiplyScalar(scale);

          // Enhanced materials for HDRI

          model.traverse(function (child) {
            if (child.isMesh) {
              child.castShadow = true;

              child.receiveShadow = true;

              if (child.material) {
                // Enhance materials to better respond to HDRI lighting

                if (child.material.isMeshStandardMaterial) {
                  child.material.envMapIntensity = 1.0; // Full environment reflection

                  child.material.roughness = Math.min(
                    child.material.roughness || 0.5,
                    0.8
                  );

                  child.material.metalness = Math.max(
                    child.material.metalness || 0,
                    0.1
                  );
                }

                // Ensure proper texture encoding

                if (child.material.map) {
                  child.material.map.encoding = THREE.sRGBEncoding;
                }
              }
            }
          });

          scene.add(model);

          window.batteryModel = model;

          console.log("Battery model with HDRI enhancements added");

          // Update Storyline

          try {
            var player = GetPlayer();

            player.SetVar("BatteryLoaded", true);

            player.SetVar("HDRILighting", true);

            player.SetVar("LastAction", "hdri_battery_loaded");
          } catch (e) {
            console.log("Storyline not available");
          }
        },

        function (progress) {
          var percent =
            progress.total > 0
              ? ((progress.loaded / progress.total) * 100).toFixed(1)
              : 0;

          console.log("Model loading progress: " + percent + "%");
        },

        function (error) {
          console.error("Error loading model:", error);
        }
      );
    }

    // Mouse controls (same as before)

    setupMouseControls();

    function setupMouseControls() {
      var mouseX = 0,
        mouseY = 0;

      var isMouseDown = false;

      var isRightMouseDown = false;

      var targetRotationY = 0;

      var targetRotationX = 0;

      var targetPanX = 0;

      var targetPanY = 0;

      renderer.domElement.addEventListener("mousedown", function (event) {
        event.preventDefault();

        isMouseDown = true;

        mouseX = event.clientX;

        mouseY = event.clientY;

        if (event.button === 2 || event.ctrlKey) {
          isRightMouseDown = true;

          isMouseDown = false;
        } else {
          isRightMouseDown = false;
        }
      });

      renderer.domElement.addEventListener("mousemove", function (event) {
        if (!isMouseDown && !isRightMouseDown) return;

        var deltaX = event.clientX - mouseX;

        var deltaY = event.clientY - mouseY;

        if (isRightMouseDown) {
          targetPanX += deltaX * 0.01;

          targetPanY -= deltaY * 0.01;
        } else {
          targetRotationY += deltaX * 0.01;

          targetRotationX += deltaY * 0.01;

          targetRotationX = Math.max(
            -Math.PI / 2,
            Math.min(Math.PI / 2, targetRotationX)
          );
        }

        mouseX = event.clientX;

        mouseY = event.clientY;
      });

      renderer.domElement.addEventListener("mouseup", function () {
        isMouseDown = false;

        isRightMouseDown = false;
      });

      renderer.domElement.addEventListener("contextmenu", function (event) {
        event.preventDefault();
      });

      renderer.domElement.addEventListener("wheel", function (event) {
        event.preventDefault();

        var scale = event.deltaY > 0 ? 1.1 : 0.9;

        camera.position.multiplyScalar(scale);

        camera.position.clampLength(2, 20);
      });

      // Animation loop

      function animate() {
        requestAnimationFrame(animate);

        if (window.batteryModel) {
          window.batteryModel.rotation.y +=
            (targetRotationY - window.batteryModel.rotation.y) * 0.05;

          window.batteryModel.rotation.x +=
            (targetRotationX - window.batteryModel.rotation.x) * 0.05;

          window.batteryModel.position.x +=
            (targetPanX - window.batteryModel.position.x) * 0.05;

          window.batteryModel.position.y +=
            (targetPanY - window.batteryModel.position.y) * 0.05;
        }

        renderer.render(scene, camera);
      }

      animate();
    }

    // Enhanced control functions with close functionality

    window.batteryControls = {
      resetView: function () {
        targetRotationX = 0;

        targetRotationY = 0;

        targetPanX = 0;

        targetPanY = 0;

        camera.position.set(5, 5, 5);

        camera.lookAt(0, 0, 0);

        console.log("View reset to default position");
      },

      changeBackgroundColor: function (hexColor) {
        scene.background = new THREE.Color(hexColor);

        console.log("Background changed to:", hexColor);
      },

      adjustExposure: function (value) {
        renderer.toneMappingExposure = value;

        console.log("HDRI exposure adjusted to:", value);
      },

      toggleWireframe: function () {
        if (window.batteryModel) {
          window.batteryModel.traverse(function (child) {
            if (child.isMesh && child.material) {
              child.material.wireframe = !child.material.wireframe;
            }
          });

          console.log("Wireframe toggled");
        }
      },

      centerModel: function () {
        targetPanX = 0;

        targetPanY = 0;

        console.log("Model centered");
      },

      setPanPosition: function (x, y) {
        targetPanX = x;

        targetPanY = y;

        console.log("Pan position set to:", x, y);
      },

      closeWindow: function () {
        closeThreeJSWindow();
      },
    };

    console.log("HDRI scene initialized successfully!");
  } catch (error) {
    console.error("Error in HDRI scene:", error);

    // Fall back to the working scene

    setTimeout(initSimpleScene, 100);
  }
} // SIMPLE BATTERY SCENE - 1920x1080 WITH SOLID BACKGROUND

// Step 1: Create container

var container = document.createElement("div");

container.id = "threejs-container";

container.style.cssText = `

    position: absolute;

    top: 50%;

    left: 50%;

    transform: translate(-50%, -50%);

    width: 900px;

    height: 600px;

    border: 2px solid #007acc;

    border-radius: 8px;

    overflow: hidden;

    background: #222;

    z-index: 1000;

`;

var slideContainer =
  document.querySelector('[data-acc-text="Slide Layer"]') || document.body;

slideContainer.appendChild(container);

// Add loading message

var loadingDiv = document.createElement("div");

loadingDiv.innerHTML = "Loading Three.js...";

loadingDiv.style.cssText = `

    color: white;

    text-align: center;

    padding: 20px;

    font-family: Arial;

`;

container.appendChild(loadingDiv);

// Step 2: Load Three.js, GLTF Loader, and RGBELoader

var script1 = document.createElement("script");

script1.src =
  "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";

script1.onload = function () {
  loadingDiv.innerHTML = "Loading GLTF Loader...";

  // Try multiple GLTF Loader sources

  var gltfSources = [
    "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js",

    "https://unpkg.com/three@0.128.0/examples/js/loaders/GLTFLoader.js",

    "https://threejs.org/examples/js/loaders/GLTFLoader.js",
  ];

  var sourceIndex = 0;

  function tryLoadGLTF() {
    if (sourceIndex >= gltfSources.length) {
      loadingDiv.innerHTML =
        "All GLTF loaders failed - initializing without model...";

      setTimeout(initSimpleSceneWithoutModel, 500);

      return;
    }

    console.log("Trying GLTF loader from:", gltfSources[sourceIndex]);

    var script2 = document.createElement("script");

    script2.src = gltfSources[sourceIndex];

    script2.onload = function () {
      console.log(
        "GLTF Loader loaded successfully from:",
        gltfSources[sourceIndex]
      );

      loadingDiv.innerHTML = "Loading HDRI Loader...";

      // Try EXR loader first, then fall back to working scene

      var exrSources = [
        "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/EXRLoader.js",

        "https://threejs.org/examples/js/loaders/EXRLoader.js",
      ];

      var exrIndex = 0;

      function tryLoadEXR() {
        if (exrIndex >= exrSources.length) {
          console.log("EXR loader failed - falling back to working scene");

          loadingDiv.innerHTML = "EXR loader failed - using standard scene...";

          setTimeout(initSimpleScene, 200);

          return;
        }

        var script3 = document.createElement("script");

        script3.src = exrSources[exrIndex];

        script3.onload = function () {
          console.log("EXR Loader loaded successfully");

          loadingDiv.innerHTML = "Initializing scene with HDRI...";

          setTimeout(initSceneWithHDRI, 100);
        };

        script3.onerror = function () {
          console.log("EXR loader failed from:", exrSources[exrIndex]);

          exrIndex++;

          setTimeout(tryLoadEXR, 200);
        };

        document.head.appendChild(script3);
      }

      tryLoadEXR();
    };

    script2.onerror = function () {
      console.log("GLTF loader failed from:", gltfSources[sourceIndex]);

      sourceIndex++;

      setTimeout(tryLoadGLTF, 200);
    };

    document.head.appendChild(script2);
  }

  tryLoadGLTF();
};

script1.onerror = function () {
  loadingDiv.innerHTML = "Error loading Three.js!";

  loadingDiv.style.color = "red";
};

document.head.appendChild(script1);

function initSimpleScene() {
  try {
    // Clear loading message

    if (loadingDiv.parentNode) {
      container.removeChild(loadingDiv);
    }

    console.log("Initializing simple scene...");

    // Scene setup

    var scene = new THREE.Scene();

    scene.background = new THREE.Color(0x222222); // Solid dark grey

    var camera = new THREE.PerspectiveCamera(75, 900 / 600, 0.1, 1000);

    camera.position.set(5, 5, 5);

    camera.lookAt(0, 0, 0);

    var renderer = new THREE.WebGLRenderer({ antialias: true });

    renderer.setSize(900, 600);

    renderer.shadowMap.enabled = true;

    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.appendChild(renderer.domElement);

    // Good lighting

    var ambientLight = new THREE.AmbientLight(0xffffff, 0.4);

    scene.add(ambientLight);

    var mainLight = new THREE.DirectionalLight(0xffffff, 0.8);

    mainLight.position.set(10, 10, 5);

    mainLight.castShadow = true;

    mainLight.shadow.mapSize.width = 2048;

    mainLight.shadow.mapSize.height = 2048;

    scene.add(mainLight);

    var fillLight = new THREE.DirectionalLight(0xffffff, 0.3);

    fillLight.position.set(-5, 5, -5);

    scene.add(fillLight);

    // Add ground plane for context (optional)

    var planeGeometry = new THREE.PlaneGeometry(10, 10);

    var planeMaterial = new THREE.MeshLambertMaterial({
      color: 0x444444,

      transparent: true,

      opacity: 0.3,
    });

    var plane = new THREE.Mesh(planeGeometry, planeMaterial);

    plane.rotation.x = -Math.PI / 2;

    plane.position.y = -2;

    plane.receiveShadow = true;

    scene.add(plane);

    // Load battery model with better debugging

    var loader = new THREE.GLTFLoader();

    var modelUrl =
      "https://raw.githubusercontent.com/btyre9/Storyline_Three.js/main/Macan_Battery_Body.glb";

    console.log("Attempting to load battery model from:", modelUrl);

    // First, let's test if the file is accessible

    fetch(modelUrl)
      .then(function (response) {
        console.log("Fetch response status:", response.status);

        console.log("Fetch response ok:", response.ok);

        if (!response.ok) {
          throw new Error("File not accessible: " + response.status);
        }

        return response.blob();
      })

      .then(function (blob) {
        console.log("File accessible, size:", blob.size, "bytes");

        // Now try loading with GLTF loader

        loader.load(
          modelUrl,

          function (gltf) {
            console.log("GLTF loaded successfully!", gltf);

            var model = gltf.scene;

            // Log model info

            console.log("Model children count:", model.children.length);

            if (model.children.length === 0) {
              console.warn("Model has no children - might be empty");

              return;
            }

            // Calculate bounding box

            var box = new THREE.Box3().setFromObject(model);

            var size = box.getSize(new THREE.Vector3());

            var center = box.getCenter(new THREE.Vector3());

            console.log("Model size:", size);

            console.log("Model center:", center);

            // Auto-scale

            var maxDimension = Math.max(size.x, size.y, size.z);

            console.log("Max dimension:", maxDimension);

            if (maxDimension === 0) {
              console.warn("Model has zero size - scaling might fail");

              var scale = 1;
            } else {
              var scale = 3 / maxDimension;
            }

            model.scale.set(scale, scale, scale);

            console.log("Applied scale:", scale);

            // Center the model properly

            model.position.copy(center).negate().multiplyScalar(scale);

            console.log("Final model position:", model.position);

            // Enable shadows and log materials

            model.traverse(function (child) {
              if (child.isMesh) {
                console.log(
                  "Found mesh:",
                  child.name,
                  "material:",
                  child.material
                );

                child.castShadow = true;

                child.receiveShadow = true;

                // Make sure material is visible

                if (child.material) {
                  child.material.transparent = false;

                  child.material.visible = true;
                }
              }
            });

            scene.add(model);

            window.batteryModel = model;

            console.log("Battery model successfully added to scene");

            // Add success indicator

            var successDiv = document.createElement("div");

            successDiv.innerHTML = "✓ Battery model loaded!";

            successDiv.style.cssText = `

                            position: absolute;

                            top: 10px;

                            right: 10px;

                            color: green;

                            background: rgba(0,0,0,0.8);

                            padding: 5px;

                            font-size: 12px;

                        `;

            container.appendChild(successDiv);

            // Update Storyline

            try {
              var player = GetPlayer();

              player.SetVar("BatteryLoaded", true);

              player.SetVar("LastAction", "battery_loaded_successfully");
            } catch (e) {
              console.log("Storyline not available");
            }
          },

          function (progress) {
            var percent =
              progress.total > 0
                ? ((progress.loaded / progress.total) * 100).toFixed(1)
                : 0;

            console.log("GLTF loading progress: " + percent + "%");
          },

          function (error) {
            console.error("GLTF loader error:", error);

            // Show detailed error

            var errorDiv = document.createElement("div");

            errorDiv.innerHTML = "❌ GLTF load failed: " + error.message;

            errorDiv.style.cssText = `

                            position: absolute;

                            top: 10px;

                            left: 10px;

                            color: red;

                            background: rgba(0,0,0,0.8);

                            padding: 10px;

                            font-size: 12px;

                            max-width: 300px;

                        `;

            container.appendChild(errorDiv);
          }
        );
      })

      .catch(function (error) {
        console.error("Fetch error:", error);

        // Show fetch error

        var fetchErrorDiv = document.createElement("div");

        fetchErrorDiv.innerHTML = "❌ File not accessible: " + error.message;

        fetchErrorDiv.style.cssText = `

                    position: absolute;

                    top: 10px;

                    left: 10px;

                    color: orange;

                    background: rgba(0,0,0,0.8);

                    padding: 10px;

                    font-size: 12px;

                    max-width: 300px;

                `;

        container.appendChild(fetchErrorDiv);
      });

    // Mouse controls with rotation AND panning

    var mouseX = 0,
      mouseY = 0;

    var isMouseDown = false;

    var isRightMouseDown = false;

    var targetRotationY = 0;

    var targetRotationX = 0;

    var targetPanX = 0;

    var targetPanY = 0;

    renderer.domElement.addEventListener("mousedown", function (event) {
      event.preventDefault();

      isMouseDown = true;

      mouseX = event.clientX;

      mouseY = event.clientY;

      // Check if right mouse button or ctrl+click for panning

      if (event.button === 2 || event.ctrlKey) {
        isRightMouseDown = true;

        isMouseDown = false;
      } else {
        isRightMouseDown = false;
      }
    });

    renderer.domElement.addEventListener("mousemove", function (event) {
      if (!isMouseDown && !isRightMouseDown) return;

      var deltaX = event.clientX - mouseX;

      var deltaY = event.clientY - mouseY;

      if (isRightMouseDown) {
        // Panning mode

        targetPanX += deltaX * 0.01;

        targetPanY -= deltaY * 0.01; // Invert Y for natural feel
      } else {
        // Rotation mode

        targetRotationY += deltaX * 0.01;

        targetRotationX += deltaY * 0.01;

        targetRotationX = Math.max(
          -Math.PI / 2,
          Math.min(Math.PI / 2, targetRotationX)
        );
      }

      mouseX = event.clientX;

      mouseY = event.clientY;
    });

    renderer.domElement.addEventListener("mouseup", function () {
      isMouseDown = false;

      isRightMouseDown = false;
    });

    // Disable context menu on right click

    renderer.domElement.addEventListener("contextmenu", function (event) {
      event.preventDefault();
    });

    // Alternative: Middle mouse button for panning

    renderer.domElement.addEventListener("auxclick", function (event) {
      if (event.button === 1) {
        // Middle mouse button

        event.preventDefault();
      }
    });

    // Zoom with mouse wheel

    renderer.domElement.addEventListener("wheel", function (event) {
      event.preventDefault();

      var scale = event.deltaY > 0 ? 1.1 : 0.9;

      camera.position.multiplyScalar(scale);

      camera.position.clampLength(2, 20);
    });

    // Animation loop

    function animate() {
      requestAnimationFrame(animate);

      // Smooth rotation and panning for battery model

      if (window.batteryModel) {
        // Apply rotation

        window.batteryModel.rotation.y +=
          (targetRotationY - window.batteryModel.rotation.y) * 0.05;

        window.batteryModel.rotation.x +=
          (targetRotationX - window.batteryModel.rotation.x) * 0.05;

        // Apply panning

        window.batteryModel.position.x +=
          (targetPanX - window.batteryModel.position.x) * 0.05;

        window.batteryModel.position.y +=
          (targetPanY - window.batteryModel.position.y) * 0.05;
      }

      renderer.render(scene, camera);
    }

    animate();

    // Control functions

    window.batteryControls = {
      resetView: function () {
        targetRotationX = 0;

        targetRotationY = 0;

        targetPanX = 0;

        targetPanY = 0;

        camera.position.set(5, 5, 5);

        camera.lookAt(0, 0, 0);

        console.log("View reset to default position");
      },

      changeBackgroundColor: function (hexColor) {
        scene.background = new THREE.Color(hexColor);

        console.log("Background changed to:", hexColor);
      },

      toggleWireframe: function () {
        if (window.batteryModel) {
          window.batteryModel.traverse(function (child) {
            if (child.isMesh && child.material) {
              child.material.wireframe = !child.material.wireframe;
            }
          });

          console.log("Wireframe toggled");
        }
      },

      centerModel: function () {
        targetPanX = 0;

        targetPanY = 0;

        console.log("Model centered");
      },

      setPanPosition: function (x, y) {
        targetPanX = x;

        targetPanY = y;

        console.log("Pan position set to:", x, y);
      },
    };

    console.log("Simple scene initialized successfully!");
  } catch (error) {
    console.error("Error in initSimpleScene:", error);

    container.innerHTML =
      '<div style="color: red; padding: 20px; font-family: Arial;">Scene Error: ' +
      error.message +
      "</div>";
  }
}

// Scene without model if GLTF loader completely fails

function initSimpleSceneWithoutModel() {
  try {
    if (loadingDiv.parentNode) {
      container.removeChild(loadingDiv);
    }

    console.log("Initializing scene without GLTF model...");

    // Scene setup

    var scene = new THREE.Scene();

    scene.background = new THREE.Color(0x222222);

    var camera = new THREE.PerspectiveCamera(75, 900 / 600, 0.1, 1000);

    camera.position.set(5, 5, 5);

    camera.lookAt(0, 0, 0);

    var renderer = new THREE.WebGLRenderer({ antialias: true });

    renderer.setSize(900, 600);

    renderer.shadowMap.enabled = true;

    container.appendChild(renderer.domElement);

    // Good lighting

    var ambientLight = new THREE.AmbientLight(0xffffff, 0.4);

    scene.add(ambientLight);

    var mainLight = new THREE.DirectionalLight(0xffffff, 0.8);

    mainLight.position.set(10, 10, 5);

    mainLight.castShadow = true;

    scene.add(mainLight);

    // Create a simple battery-like shape using built-in geometries

    var batteryGroup = new THREE.Group();

    // Main body

    var bodyGeometry = new THREE.BoxGeometry(3, 1.5, 1);

    var bodyMaterial = new THREE.MeshLambertMaterial({ color: 0x333333 });

    var body = new THREE.Mesh(bodyGeometry, bodyMaterial);

    batteryGroup.add(body);

    // Positive terminal

    var terminalGeometry = new THREE.CylinderGeometry(0.2, 0.2, 0.3, 12);

    var terminalMaterial = new THREE.MeshLambertMaterial({ color: 0xcccccc });

    var posTerminal = new THREE.Mesh(terminalGeometry, terminalMaterial);

    posTerminal.position.set(1.2, 0.9, 0);

    batteryGroup.add(posTerminal);

    // Negative terminal

    var negTerminal = new THREE.Mesh(terminalGeometry, terminalMaterial);

    negTerminal.position.set(-1.2, 0.9, 0);

    batteryGroup.add(negTerminal);

    // Label area

    var labelGeometry = new THREE.PlaneGeometry(2, 0.8);

    var labelMaterial = new THREE.MeshLambertMaterial({ color: 0x666666 });

    var label = new THREE.Mesh(labelGeometry, labelMaterial);

    label.position.set(0, 0, 0.51);

    batteryGroup.add(label);

    // Enable shadows

    batteryGroup.traverse(function (child) {
      if (child.isMesh) {
        child.castShadow = true;

        child.receiveShadow = true;
      }
    });

    scene.add(batteryGroup);

    window.batteryModel = batteryGroup;

    // Mouse controls

    var mouseX = 0,
      mouseY = 0;

    var isMouseDown = false;

    var targetRotationY = 0;

    var targetRotationX = 0;

    renderer.domElement.addEventListener("mousedown", function (event) {
      isMouseDown = true;

      mouseX = event.clientX;

      mouseY = event.clientY;
    });

    renderer.domElement.addEventListener("mousemove", function (event) {
      if (!isMouseDown) return;

      var deltaX = event.clientX - mouseX;

      var deltaY = event.clientY - mouseY;

      targetRotationY += deltaX * 0.01;

      targetRotationX += deltaY * 0.01;

      mouseX = event.clientX;

      mouseY = event.clientY;
    });

    renderer.domElement.addEventListener("mouseup", function () {
      isMouseDown = false;
    });

    // Animation

    function animate() {
      requestAnimationFrame(animate);

      batteryGroup.rotation.y +=
        (targetRotationY - batteryGroup.rotation.y) * 0.05;

      batteryGroup.rotation.x +=
        (targetRotationX - batteryGroup.rotation.x) * 0.05;

      renderer.render(scene, camera);
    }

    animate();

    // Show info message

    var infoDiv = document.createElement("div");

    infoDiv.innerHTML =
      "GLTF Loader unavailable - showing built-in battery shape";

    infoDiv.style.cssText = `

            position: absolute;

            top: 10px;

            left: 10px;

            color: yellow;

            background: rgba(0,0,0,0.8);

            padding: 10px;

            font-size: 12px;

        `;

    container.appendChild(infoDiv);

    console.log("Scene with built-in battery shape ready");
  } catch (error) {
    console.error("Error in scene without model:", error);

    setTimeout(initTestScene, 100);
  }
}
