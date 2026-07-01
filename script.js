const URL =
"https://teachablemachine.withgoogle.com/models/UeWYO4Dz1/";

let model;
let webcam;
let labelContainer;
let maxPredictions;

async function init() {

    document.getElementById("startBtn").disabled = true;
    document.getElementById("startBtn").innerText = "Loading...";

    const modelURL = URL + "model.json";
    const metadataURL = URL + "metadata.json";

    model = await tmImage.load(modelURL, metadataURL);

    maxPredictions = model.getTotalClasses();

    webcam = new tmImage.Webcam(400, 400, true);

    await webcam.setup();
    await webcam.play();

    window.requestAnimationFrame(loop);

    document.getElementById("webcam-container").innerHTML = "";
    document.getElementById("webcam-container")
        .appendChild(webcam.canvas);

    labelContainer =
        document.getElementById("label-container");

    labelContainer.innerHTML = "";

    for(let i=0;i<maxPredictions;i++){

        const div = document.createElement("div");

        div.className = "predictionCard";

        labelContainer.appendChild(div);
    }

    document.getElementById("startBtn").innerText =
        "Camera Running";
}

async function loop() {

    webcam.update();

    await predict();

    window.requestAnimationFrame(loop);
}

async function predict() {

    const prediction =
        await model.predict(webcam.canvas);

    let highestClass = "";
    let highestProb = 0;

    for(let i=0;i<maxPredictions;i++){

        const probability =
            prediction[i].probability;

        const percent =
            (probability * 100).toFixed(1);

        if(probability > highestProb){

            highestProb = probability;

            highestClass =
                prediction[i].className;
        }

        labelContainer.childNodes[i].innerHTML =

        `
        <div class="classText">
            <span>${prediction[i].className}</span>
            <span>${percent}%</span>
        </div>

        <div class="barBackground">
            <div class="barFill"
                 style="width:${percent}%;">
            </div>
        </div>
        `;
    }

    document.getElementById("topPrediction").innerHTML =
        "🏆 Detected: " +
        highestClass +
        " (" +
        (highestProb*100).toFixed(1) +
        "%)";
}
