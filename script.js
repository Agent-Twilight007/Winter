// --- Local Storage ---
let syllabus = JSON.parse(localStorage.getItem("syllabus"))||{};
let tracker = JSON.parse(localStorage.getItem("tracker"))||{};
const workouts=["Push","Pull","Legs","Explosive","Core","Push","Pull"];
const meals=["Breakfast","Lunch","Dinner"];

function getTodayStr(){return new Date().toISOString().split('T')[0];}

// --- Syllabus Save ---
document.getElementById("saveSyllabus").addEventListener("click",()=>{
    const subj=document.getElementById("subjectName").value.trim();
    const topics=document.getElementById("topics").value.trim().split(",").map(t=>t.trim()).filter(t=>t);
    if(subj && topics.length){ 
        syllabus[subj]=topics; 
        localStorage.setItem("syllabus",JSON.stringify(syllabus));
        alert(`Syllabus saved for ${subj}`);
        generateDailyPlan(); displayTasks(); displayWorkout(); updateCharts(); getAISuggestions();
    } else alert("Enter subject and topics.");
});

// --- Daily Plan ---
function generateDailyPlan(){
    const today=getTodayStr();
    if(!tracker[today]){
        tracker[today]={study:{}, workout:workouts[new Date().getDate()%workouts.length], anime:false, meals:{}, notes:""};
        for(let subj in syllabus) tracker[today].study[subj]=2;
        for(let meal of meals) tracker[today].meals[meal]=false;
        localStorage.setItem("tracker",JSON.stringify(tracker));
    }
}

// --- Display Tasks ---
function displayTasks(){
    generateDailyPlan();
    const today=getTodayStr();
    const container=document.getElementById("tasksContainer");
    container.innerHTML="";
    for(let subj in tracker[today].study){
        const label=document.createElement("label");
        label.innerHTML=`<input type="checkbox" id="${subj}" ${tracker[today].study[subj]>=2?"checked":""}> ${subj}: ${tracker[today].study[subj]} hrs`;
        container.appendChild(label);
    }
    const workoutLabel=document.createElement("label");
    workoutLabel.innerHTML=`<input type="checkbox" id="workout"> Workout: ${tracker[today].workout}`;
    container.appendChild(workoutLabel);
    const animeLabel=document.createElement("label");
    animeLabel.innerHTML=`<input type="checkbox" id="anime"> Anime 30 min`;
    container.appendChild(animeLabel);
    for(let meal of meals){
        const mealLabel=document.createElement("label");
        mealLabel.innerHTML=`<input type="checkbox" id="${meal}"> ${meal}`;
        container.appendChild(mealLabel);
    }
}

// --- Save Progress ---
document.getElementById("save").addEventListener("click",()=>{
    const today=getTodayStr();
    for(let subj in tracker[today].study){ tracker[today].study[subj]=document.getElementById(subj).checked?2:0; }
    tracker[today].workout=document.getElementById("workout").checked?tracker[today].workout:"";
    tracker[today].anime=document.getElementById("anime").checked;
    for(let meal of meals){ tracker[today].meals[meal]=document.getElementById(meal).checked; }
    localStorage.setItem("tracker",JSON.stringify(tracker));
    updateCharts(); getAISuggestions();
});

// --- Workout Table ---
function displayWorkout(){
    const container=document.getElementById("workoutTableContainer");
    container.innerHTML="<table><tr><th>Day</th><th>Workout</th></tr></table>";
    const table = container.querySelector("table");
    const todayIndex=new Date().getDay();
    const days=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
    for(let i=0;i<7;i++){
        const tr=document.createElement("tr");
        tr.innerHTML=`<td>${days[i]}</td><td ${i===todayIndex?'style="background:#ff7f50;color:white"':''}>${workouts[i]}</td>`;
        table.appendChild(tr);
    }
    document.getElementById("todayWorkout").innerHTML=`Today's Routine: Warm-up 5min → ${workouts[todayIndex]} 20min → Stretch 5min`;
}

// --- AI Suggestions ---
async function getAISuggestions(){
    const today=getTodayStr();
    const prompt=`Generate a personalized study plan for today, suggest workout intensity, and give a motivational message.
    Topics left: ${JSON.stringify(tracker[today].study)}
    Weekly workout: ${workouts}`;
    try{
        const response = await fetch('http://localhost:3000/getAI',{
            method:'POST',
            headers:{'Content-Type':'application/json'},
            body:JSON.stringify({prompt})
        });
        const data = await response.json();
        document.getElementById("aiQuote").innerText=data.text;
    } catch(err){
        document.getElementById("aiQuote").innerText="💪 Keep pushing! Complete your hardest topic first today!";
    }
}

// --- Charts Placeholder ---
function updateCharts(){}

// --- Init ---
window.onload=()=>{
    displayTasks();
    displayWorkout();
    getAISuggestions();
    updateCharts();
};
