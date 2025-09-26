let titleScreen;
let newgameScreen;
let mainScreen;
let drawScreen;
let finishScreen;

let titleScreenButtons = [];
let newgameScreenButtons = [];
let mainScreenButtons = [];
let drawScreenButtons = [];
let finishScreenButtons = [];

let teams = [];
let teamNameEditing = -1;
let validKeys = "abcdefghijklmnopqrstuvwxyzæøåABCDEFGHIJKLMNOPQRTSUVWXYZÆØÅ 1234567890+!#¤%&/()=?@£${[]}|<>-_.,;:'*^~¨½§";
let turn = -1;
let teamPos = [-1,-1,-1,-1];
let posToX = [];
let posToY = [];
let teamHasRolled = 0;
let diceRoll = 0;
let mapTopolegy = [[]];
let posToHouse = [];
let teamColors = [];
let teamTimeRecorder = [[]];
let teamdilemaRecorder = [[]];
let liveCard;
let cardsText = [];
let cardsTitle = [];
let numOfCards = 40;

let timer1 = 0;

let positions;
let mapTopolegyPRELOAD;
let mainKort;
let diceTexture;
let editIcon;
let teamIcon;
let cardsPRELOAD = [];

function preload() {
    mainKort = loadImage('assets/mainKort.png', img => { console.log("ok") }, err => console.log('load error', err));
    positions = loadStrings('assets/positionMap.txt', img => { console.log("ok")  }, err => console.log('load error', err));
    diceTexture = loadImage('assets/diceTexture.png', img => { console.log("ok")  }, err => console.log('load error', err));
    mapTopolegyPRELOAD = loadStrings('assets/mapTopolegy.txt', img => { console.log("ok")  }, err => console.log('load error', err));
    editIcon = loadImage('assets/editIcon.png', img => { console.log("ok")  }, err => console.log('load error', err));
    teamIcon = loadImage('assets/teamIcons.png', img => { console.log("ok")  }, err => console.log('load error', err));
    for (let i = 0; i < numOfCards; i++) {
        cardsPRELOAD[i] = loadStrings(`assets/dilemas/${i}.txt`);
    }
}

function setup() {
    createCanvas(windowWidth, windowHeight);
    textAlign(CENTER, CENTER);
    textSize(20);

    titleScreenButtons = [
        new Button(windowWidth/2, 250, 400, 100, color(75,173,64,170), color(0,0,0), "Start",  color(0,0,0), newGame, true),
        new Button(windowWidth/2, 400, 400, 100, color(173,64,64,170), color(0,0,0), "Luk spil",  color(0,0,0), closeWindow, true)
    ];
    newgameScreenButtons = [
        new Button(windowWidth/2, windowHeight-70, 300, 60, color(75,173,64,170), color(0,0,0), "Nyt spil",  color(0,0,0), createGame, true),
        new Button(windowWidth/2-230, -100, 30, 30, color(255,100), color(200,100), "+", color(200), addTeam, true),
        new Button(windowWidth/2, -100, 400, 60, color(0,0), color(0,0), "", color(0,0), editTeam0, true),
        new Button(windowWidth/2, -100, 400, 60, color(0,0), color(0,0), "", color(0,0), editTeam1, true),
        new Button(windowWidth/2, -100, 400, 60, color(0,0), color(0,0), "", color(0,0), editTeam2, true),
        new Button(windowWidth/2, -100, 400, 60, color(0,0), color(0,0), "", color(0,0), editTeam3, true),
        new Button(windowWidth/2+230, -100, 30, 30, color(255), color(200), "X", color(50), deleteTeam0, true),
        new Button(windowWidth/2+230, -100, 30, 30, color(255), color(200), "X", color(50), deleteTeam1, true),
        new Button(windowWidth/2+230, -100, 30, 30, color(255), color(200), "X", color(50), deleteTeam2, true),
        new Button(windowWidth/2+230, -100, 30, 30, color(255), color(200), "X", color(50), deleteTeam3, true),
        new Button(100, 60, 100, 60, color(173,64,64,170), color(0,0,0), "Tilbage",  color(0,0,0), goBack, true)
    ];
    mainScreenButtons = [
        new Button(windowWidth/2, windowHeight-80, 100, 100, color(0,0), color(0,0), "", color(0,0), rollDice, true),
        new Button(windowWidth/2, 130+windowWidth*(5/16), 250,80, color(205,202,133), color(105,102,33), "Træk kort", color(0,0,0), getDilema, false)
    ];
    drawScreenButtons = [
        new Button(200,windowHeight-100, 180, 100, color(150,132,78), color(0), "A", color(0), pickedOptionA, true),
        new Button(windowWidth-200,windowHeight-100, 180, 100, color(150,132,78), color(0), "B", color(0), pickedOptionB, true)
    ];
    finishScreenButtons = [
        new Button(windowWidth/2, windowHeight/2+130, 450, 100, color(75,173,64,170), color(0,0,0), "Nyt spil",  color(0,0,0), toTitleScreen, true)
    ];

    titleScreen = new Screen(true, titleScreenDesign);
    newgameScreen = new Screen(false, newgameScreenDesign);
    mainScreen = new Screen(false, mainScreenDesign);
    drawScreen = new Screen(false, drawScreenDesign);
    finishScreen = new Screen(false, finishedScreenDesign);

    //bake coordinates:
    for (let i = 0; i < positions.length; i++) {
        let posses = split(positions[i],',');
        posToX[i] = int(posses[0]);
        posToY[i] = int(posses[1]);
    }

    //bake mapTopolegy:
    for (let i = 0; i < mapTopolegyPRELOAD.length; i++) {
        mapTopolegy[i] = split(split(mapTopolegyPRELOAD[i],',')[0],'.');
        posToHouse[i] = int(split(mapTopolegyPRELOAD[i],',')[1]);
    }

    teamColors = [color(94,177,227), color(228,121,95), color(228,223,94), color(155,103,168)];

    //bake cards:
    for (let i = 0; i < cardsPRELOAD.length; i++) {
        cardsTitle[i] = cardsPRELOAD[i][0];

        out = "";
        for (let l = 1; l < cardsPRELOAD[i].length; l++) {
            out = out + cardsPRELOAD[i][l] + "\n";
        }
        cardsText[i] = out;
    }
}

function draw() {
    background(247, 234, 213);
    //background(12,7,43)
    titleScreen.draw();
    newgameScreen.draw();
    mainScreen.draw();
    drawScreen.draw();
    finishScreen.draw();
}

function titleScreenDesign() {
    fill(0);
    stroke(0);
    textSize(50);
    text("Byspil",windowWidth/2,100);
    textSize(20);

    for (let i = 0; i < titleScreenButtons.length; i++) {
        titleScreenButtons[i].draw();
    }
}

function newgameScreenDesign() {
    fill(0);
    stroke(0);
    textSize(40);
    text("Lav hold:", windowWidth/2, 50);
    textSize(20);

    for(let i = 0; i < 4; i++) {
        newgameScreenButtons[i+2].y = -100;
        newgameScreenButtons[i+2].calcboundingbox();
        newgameScreenButtons[i+6].y = -100;
        newgameScreenButtons[i+6].calcboundingbox();
    }

    for (let i = 0; i < teams.length; i++) {
        if (teamNameEditing == i) {fill(225);}
        else {
            fill(255);
        }
        stroke(200);
        rect(windowWidth/2-200, 80*i+100, 400, 60);
        fill(50);
        stroke(50);
        text(teams[i], windowWidth/2, 80*i+130);
        text(str(i+1) + ":",windowWidth/2-220, 80*i+130);
        if (i === 0) {fill(teamColors[0]);}
        else if (i === 1) {fill(teamColors[1]);}
        else if (i === 2) {fill(teamColors[2]);}
        else if (i === 3) {fill(teamColors[3]);}
        circle(windowWidth/2-260, 80*i+130,30);
        newgameScreenButtons[i+2].y = 80*i+130;
        newgameScreenButtons[i+2].calcboundingbox();
        newgameScreenButtons[i+6].y = 80*i+130;
        newgameScreenButtons[i+6].calcboundingbox();
        image(editIcon, windowWidth/2+165, 80*i+115, 30, 30);
    }
    if (teams.length < 4) {
        newgameScreenButtons[1].y = 80*teams.length+130;
        newgameScreenButtons[1].calcboundingbox();
        fill(255,100);
        stroke(200,100);
        rect(windowWidth/2-200, 80*teams.length+100, 400, 60);
        fill(0,100);
        stroke(0,100);
        text("Hold " + str(int(teams.length)+1), windowWidth/2, 80*teams.length+130);
    } else {
        newgameScreenButtons[1].y = -100;
        newgameScreenButtons[1].calcboundingbox();
    }

    if (teams.length >= 2) {
        newgameScreenButtons[0].color = color(75,173,64,170);
        newgameScreenButtons[0].outline = color(0);
        newgameScreenButtons[0].textColor = color(0);
    } else {
        newgameScreenButtons[0].color = color(75,173,64,70);
        newgameScreenButtons[0].outline = color(40,100);
        newgameScreenButtons[0].textColor = color(40,100);

    }

    for (let i = 0; i < newgameScreenButtons.length; i++) {
        newgameScreenButtons[i].draw();
    }
}

function mainScreenDesign() {
    fill(teamColors[turn]);
    stroke(teamColors[turn]);
    textSize(30);
    text("Tur: " + teams[turn],windowWidth/2,25);
    textSize(20);
    fill(0);
    stroke(0);
    image(mainKort, 0, 50,windowWidth,windowWidth*(6/16));

    //draw players
    for (let i = 0; i < teams.length; i++) {
        //how many on pos?
        let count = numOfPlayersOnPos(teamPos[i]);
        let num = count.length-1;

        let numOfPlayersBelowUs = 0;
        for (let n = 0; n < count.length; n++) {
            if (count[n] < i) {numOfPlayersBelowUs++ ;}
        }
        
        let dx = 0-(num*9)+(numOfPlayersBelowUs*2*9);
        image(teamIcon, posToX[teamPos[i]]*(windowWidth/4096)-15+dx, posToY[teamPos[i]]*(windowWidth/4096)+10, 40, 40, i*300, 0, 300, 300);
    }
    
    //dice code:
    if (teamHasRolled === 0) { //has not rolled
        mainScreenButtons[0].active = true;
        mainScreenButtons[1].active = false;
    } else if (teamHasRolled === 1) { //has rolled but not moved
        mainScreenButtons[0].active = false;
        mainScreenButtons[1].active = false;
        let playerMoveTo = findPlayerSpot(teamPos[turn]);
        fill(0,0);
        stroke(50,100,200);
        strokeWeight(5);
        circle(posToX[playerMoveTo]*(windowWidth/4096),posToY[playerMoveTo]*(windowWidth/4096)+50,40);
        strokeWeight(1);
    } else { //has rolled and moved
        mainScreenButtons[0].active = false;
        mainScreenButtons[1].active = true;
    }
    //draw dice:
    let sx;
    let sy;
    if (diceRoll === 1) {sx = 225; sy = 225;}
    else if (diceRoll === 2) {sx = 450; sy = 675;}
    else if (diceRoll === 3) {sx = 225; sy = 450;}
    else if (diceRoll === 4) {sx = 225; sy = 0;}
    else if (diceRoll === 5) {sx = 0; sy = 675;}
    else {sx = 225; sy = 675;}
    image(diceTexture, windowWidth/2-50,windowHeight-130,100,100,sx,sy,225,225);

    for (let i = 0; i < mainScreenButtons.length; i++) {
        mainScreenButtons[i].draw();
    }

    if (teamHasRolled === 1 || teamHasRolled === 2) {
        fill(247, 234, 213, 200);
        stroke(0,0);
        rect(windowWidth/2-50,windowHeight-130,100,100);
        stroke(0);
    }
}

function drawScreenDesign() {
    fill(196,189,149);
    rect(windowWidth/2-300,windowHeight/2-250,600,500);

    fill(0);
    textAlign(CENTER,TOP);
    textSize(30);
    text(cardsTitle[liveCard], windowWidth/2, windowHeight/2-240);
    textSize(20);
    textAlign(LEFT, TOP);
    text(cardsText[liveCard], windowWidth/2-270, windowHeight/2-170, 540, 370);

    for (let i = 0; i < drawScreenButtons.length; i++) {
        drawScreenButtons[i].draw();
    }
}

function finishedScreenDesign() {
    fill(teamColors[turn]);
    stroke(teamColors[turn]);
    textSize(100);
    text("🎉 " + teams[turn] + " 🎉",windowWidth/2,windowHeight/2);
    textSize(50);
    fill(0);
    stroke(0);
    text("Vinder:",windowWidth/2,windowHeight/2-100);
    textSize(20);

    for (let i = 0; i < finishScreenButtons.length; i++) {
        finishScreenButtons[i].draw();
    }
}

function newGame() {
    titleScreen.show = false;
    newgameScreen.show = true;
    teams = ["Hold 1","Hold 2"];
}

function getDilema() {
    liveCard = random(cardsLeft());

    append(teamdilemaRecorder[turn],liveCard);
    timer1 = millis();
    mainScreen.show = false;
    drawScreen.show = true;
}

function cardsLeft() {
    let out = [];

    for (let i = 0; i < numOfCards; i++) {
        append(out,i);
    }

    for(let i = 0; i < teams.length; i++) {
        for (let m = 0; m < teamdilemaRecorder[i].length; m++) {
            out.splice(out.indexOf(teamdilemaRecorder[i][m]),1);
        }
    }

    console.log(out);
    return out;
}

function goBack() {
    if (newgameScreen.show == true) {
        teamNameEditing = -1;
        newgameScreen.show = false;
        titleScreen.show = true;
    } else if (mainScreen.show == true) {
        mainScreen.show = false;
        newgameScreen.show = true;
    } else if (drawScreen.show == true) {
        drawScreen.show = false;
        mainScreen.show = true;
    }
}

function toTitleScreen() {
    finishScreen.show = false;
    titleScreen.show = true;
    reInicialize();
}

function addTeam(){
    teams.push("Hold " + str(int(teams.length)+1));
}

function createGame() {
    if (teams.length >= 2) {
        mainScreen.show = true;
        newgameScreen.show = false;
        turn = 0;

        teamTimeRecorder = [];
        teamdilemaRecorder = [];
        for(let i = 0; i < teams.length; i++) {
            teamPos[i] = 0;
            append(teamTimeRecorder, []);
            append(teamdilemaRecorder, []);
        }
        

    } 
}

function rollDice() {
    diceRoll = random([1,1,1,2,2,2,3,3,4,4,5,6]);
    teamHasRolled = 1;
    console.log("player rolled: " + diceRoll);
}

function findPlayerSpot(spot) {
    let seacth = spot;
    for (let i = 0; i < diceRoll; i++) {
        if (mapTopolegy[seacth][0] === "F") {
            break;
        }
        seacth = mapTopolegy[seacth][0];
    }
    return(seacth);
}

function movePlayer(I) {
    teamHasRolled = 2;
    teamPos[turn] = I;
    if (mapTopolegy[teamPos[turn]][0] === "F") { //game is finished
        finishScreen.show = true;
        mainScreen.show = false;
    } else if (posToHouse[teamPos[turn]] === -1) { //next persons turn
        nextPersonsTurn();
    }
}

function nextPersonsTurn() {
    teamHasRolled = 0;
    turn ++;
    if (turn >= teams.length) {
        turn = 0;
    }
}
function pickedOptionA() {pickedOption(0);}
function pickedOptionB() {pickedOption(1);}

function pickedOption(i) {
    nextPersonsTurn();
    goBack();
    append(teamTimeRecorder[turn], (millis()-timer1));
    timer1 = 0;

    liveCard = -1;
}

function reInicialize() {
    teams = [];
    teamNameEditing = -1;
    turn = -1;
    teamPos = [-1,-1,-1,-1];
    teamHasRolled = 0;
    diceRoll = 0;
}

function numOfPlayersOnPos(p) {
    let count = []
    for (let i = 0; i < teams.length; i++) {
        if (teamPos[i] === p) {append(count, i);}
    }
    return count;
}

function editTeam0() {teamNameEditing = 0;}
function editTeam1() {teamNameEditing = 1;}
function editTeam2() {teamNameEditing = 2;}
function editTeam3() {teamNameEditing = 3;}

function deleteTeam0() {teams = (teams.slice(0,0)).concat(teams.slice(0+1));}
function deleteTeam1() {teams = (teams.slice(0,1)).concat(teams.slice(1+1));}
function deleteTeam2() {teams = (teams.slice(0,2)).concat(teams.slice(2+1));}
function deleteTeam3() {teams = (teams.slice(0,3)).concat(teams.slice(3+1));}

function closeWindow() {
    window.close();
}

function keyPressed() {
    if (teamNameEditing != -1) {
        if (keyCode === 13 || keyCode === 27) {
            teamNameEditing = -1;
        } else if (keyCode === 8) {
            teams[teamNameEditing] = teams[teamNameEditing].slice(0, -1);
        } else if (validKeys.includes(key + "") && teams[teamNameEditing].length < 18) {
            teams[teamNameEditing] = teams[teamNameEditing] + key;
        }
    }
    if (drawScreen.show === true) {
        if (keyCode === 65) { //A
            pickedOptionA()
        } else if (keyCode === 66) { //B
            pickedOptionB()
        }
    }
}

function mouseClicked() {
    if (titleScreen.show == true) {
        for (let i = 0; i < titleScreenButtons.length; i++) {
            titleScreenButtons[i].checkIfmouseInside(mouseX,mouseY);
        }
    } else if (newgameScreen.show == true) {
        for (let i = 0; i < newgameScreenButtons.length; i++) {
            newgameScreenButtons[i].checkIfmouseInside(mouseX,mouseY);
        }
    } else if (mainScreen.show == true) {
        if (teamHasRolled === 1) {
            let playerMoveTo = findPlayerSpot(teamPos[turn]);
            let xpos = posToX[playerMoveTo]*(windowWidth/4096);
            let ypos = posToY[playerMoveTo]*(windowWidth/4096)+50;
            let dx = mouseX-xpos;
            let dy = mouseY-ypos;
            if (sqrt(dx*dx+dy*dy) < 50) {// move player
                movePlayer(playerMoveTo);
            }
        }
        for (let i = 0; i < mainScreenButtons.length; i++) {
            mainScreenButtons[i].checkIfmouseInside(mouseX,mouseY);
        }
    } else if (drawScreen.show == true) {
        for (let i = 0; i < drawScreenButtons.length; i++) {
            drawScreenButtons[i].checkIfmouseInside(mouseX,mouseY);
        }
    } else if (finishScreen.show == true) {
        for (let i = 0; i < finishScreenButtons.length; i++) {
            finishScreenButtons[i].checkIfmouseInside(mouseX,mouseY);
        }
    }
}

class Screen {
    constructor(S, dF) {
        this.show = S;
        this.designFunc = dF;
    }

    draw() {
        if(this.show) {
            this.designFunc();
        }
    }
}

class Button {
    constructor(X, Y, W, H, C, L, T, S, F, A) {
        this.x = X;
        this.y = Y;
        this.w = W;
        this.h = H;
        this.color = C;
        this.outline = L;
        this.text = T;
        this.textColor = S;
        this.onClick = F;
        this.active = A;

        this.x1 = this.x-this.w*0.5;
        this.x2 = this.w+this.x1;
        this.y1 = this.y-this.h*0.5;
        this.y2 = this.h+this.y1;
    }

    draw() {
        if (this.active) {
            textAlign(CENTER,CENTER);
            fill(this.color);
            stroke(this.outline);
            rect(this.x1,this.y1,this.w,this.h);
            fill(this.textColor);
            text(this.text,this.x,this.y);
        }
    }

    checkIfmouseInside(X,Y){
        if (X > this.x1 && X < this.x2 && Y > this.y1 && Y < this.y2 && this.active) {
            this.onClick();
            return(true);
        }
        return(false);
    }

    calcboundingbox() {
        this.x1 = this.x-this.w*0.5;
        this.x2 = this.w+this.x1;
        this.y1 = this.y-this.h*0.5;
        this.y2 = this.h+this.y1;
    }
}