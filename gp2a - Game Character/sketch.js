/*

The Game Project

2 - Game character

Use p5 drawing functions such as rect, ellipse, line, triangle and
point to draw the different states of your game character.

Write the code so that your character appears inside the box for each
state.

IMPORTANT: For each box the variables gameChar_x & gameChar_y are set to the bottom
center of the box. You must combine these variables with arithmetic to
determine the position of each shape that you draw. This will later allow
you to adjust the position of your game character.

Each state is worth two marks:

//standing front facing = 2
//jumping facing forwards = 2
//walking left = 2
//walking right = 2
//jumping left and jumping right = 2

0 marks = not a reasonable attempt
1 mark = attempted but it lacks detail and you didn't use gameChar_x and gameChar_y correctly
2 marks = you've used a selction of shape functions and made consistent use of gameChar_x and gameChar_y

WARNING: Do not get too carried away. Around 10-20 lines of code should work for each state of your game character.

*/

var gameChar_x = 0;
var gameChar_y = 0;

// colours used by the character
var BLUE = '#0b5a7e', GRAY = '#9b9b9d', YEL = '#f8c610', SKIN = '#fbc99a';

// overall size of the character: change this one number to make it bigger or smaller
var charScale = 0.074;

function setup() {
	createCanvas(400, 600);
}

function draw() {
	background(255);

	//Standing, facing frontwards

	stroke(100);
	noFill();
	rect(20, 60, 50, 80);
	noStroke();
	fill(0);
	text("1. standing front facing", 20, 160);

	gameChar_x = 45;
	gameChar_y = 137;
	//Add your code here ...
	drawFront(false);


	//Jumping facing forwards
	stroke(100);
	noFill();
	rect(220, 60, 50, 80);
	noStroke();
	fill(0);
	text("2. jumping facing forwards", 220, 160);

	gameChar_x = 245;
	gameChar_y = 137;
	//Add your code here ...
	drawFront(true);


	//Walking, turned left
	stroke(100);
	noFill();
	rect(20, 260, 50, 80);
	noStroke();
	fill(0);
	text("3. Walking left", 20, 360);

	gameChar_x = 45;
	gameChar_y = 337;
	//Add your code here ...
	drawSide(1, false);


	//Walking, turned right
	stroke(100);
	noFill();
	rect(220, 260, 50, 80);
	noStroke();
	fill(0);
	text("4. Walking right", 220, 360);

	gameChar_x = 245;
	gameChar_y = 337;
	//Add your code here ...
	drawSide(-1, false);


	//Jumping right
	stroke(100);
	noFill();
	rect(20, 460, 50, 80);
	noStroke();
	fill(0);
	text("5. Jumping to the right", 20, 560);

	gameChar_x = 45;
	gameChar_y = 537;
	//Add your code here ...
	drawSide(-1, true);


	//Jumping to the left
	stroke(100);
	noFill();
	rect(220, 460, 50, 80);
	noStroke();
	fill(0);
	text("6. Jumping to the left", 220, 560);

	gameChar_x = 245;
	gameChar_y = 537;
	//Add your code here ...
	drawSide(1, true);

}

// ===============================================================
// CHARACTER
//
// The six states are drawn by two functions:
//   drawFront(jumping)        - standing (false) or jumping (true), facing forwards
//   drawSide(facing, jumping) - facing = 1 looks left, -1 looks right;
//                               jumping = false walks, true jumps
//
// Everything is positioned from gameChar_x and gameChar_y (bottom centre of
// the box) and sized by charScale.
// ===============================================================

// The character is drawn in a big 778 x 1280 "design space" so the numbers are
// easy to work with. This moves that space to (gameChar_x, gameChar_y), shrinks
// it by charScale, and flips it left/right when facing = -1.
// Every figure starts with this and ends with pop().
function startFigure(facing) {
	push();
	translate(gameChar_x, gameChar_y);
	scale(charScale * facing, charScale);
	translate(-370, -1146);
	stroke(0); strokeWeight(22); strokeJoin(ROUND);
}

// draws a shape once, then again mirrored around the centre line (x = 370)
function both(shape) {
	shape();
	push(); translate(740, 0); scale(-1, 1); shape(); pop();
}

// ---------------------------------------------------------------
// Front facing: standing or jumping
// ---------------------------------------------------------------
function drawFront(jumping) {
	startFigure(1);

	// cape (when jumping, a second copy is shifted sideways)
	var cape = function () {
		beginShape();
		vertex(250, 790);
		bezierVertex(120, 815, 50, 900, 48, 1000);
		bezierVertex(48, 1045, 54, 1075, 62, 1100);
		bezierVertex(105, 1092, 140, 1068, 190, 1040);
		vertex(250, 1040);
		endShape(CLOSE);
	};
	fill(BLUE);
	both(function () {
		cape();
		if (jumping) { push(); translate(120, 0); cape(); pop(); }
	});

	// legs and trunks (when jumping they are rotated outwards)
	var rotated = function (x, y, w, h, r) {
		both(function () {
			push(); rotate(0.45); translate(400, -180);
			rect(x, y, w, h, r);
			pop();
		});
	};
	fill(BLUE);
	if (jumping) rotated(170, 1070, 190, 100, 45);
	else { rect(170, 1070, 190, 100, 45); rect(378, 1070, 190, 100, 45); }

	fill(GRAY);
	if (jumping) rotated(170, 930, 200, 150, 20);
	else rect(170, 950, 400, 130, 20);

	// blue underwear band under the belt
	noStroke(); fill(BLUE);
	beginShape();
	vertex(170, 952); vertex(570, 952); vertex(570, 978);
	bezierVertex(500, 985, 430, 990, 370, 1015);
	bezierVertex(310, 990, 240, 985, 170, 978);
	endShape(CLOSE);
	stroke(0); strokeWeight(9); noFill();
	beginShape();
	vertex(170, 978);
	bezierVertex(240, 985, 310, 990, 370, 1015);
	bezierVertex(430, 990, 500, 985, 570, 978);
	endShape();
	if (!jumping) {
		strokeWeight(18);
		line(370, 1015, 370, 1070);     // line between the legs
	}

	// arms
	stroke(0); strokeWeight(22); fill(BLUE);
	both(function () {
		if (jumping) circle(5, 666, 140);
		else circle(120, 860, 125);
	});

	// torso and shoulders (drawn in a different order when jumping)
	var torso = function () {
		fill(GRAY);
		beginShape();
		vertex(225, 710); vertex(515, 710); vertex(565, 955); vertex(175, 955);
		endShape(CLOSE);
	};
	var shoulders = function () {
		fill(GRAY);
		both(function () {
			if (jumping) {
				push();
				translate(210, 790);        // rotate around the shoulder
				rotate(0.5);
				translate(-210, -790);
				rect(230, 720, -230, 120, 20);
				pop();
			} else {
				beginShape();
				vertex(100, 792); vertex(222, 710); vertex(200, 805); vertex(180, 848);
				endShape(CLOSE);
			}
		});
	};
	if (jumping) { shoulders(); torso(); }
	else { torso(); shoulders(); }

	// belt
	fill(0); noStroke();
	rect(165, 906, 410, 54);
	fill(YEL);
	for (var x = 170; x < 575; x += 41) {
		if (x > 320 && x < 410) continue;   // room for the buckle
		rect(x, 914, 30, 38);
	}
	stroke(0); strokeWeight(8); fill(YEL);
	rect(338, 904, 64, 58, 4);
	noFill(); strokeWeight(7);
	rect(352, 918, 36, 30);

	// bat emblem
	noStroke(); fill(0);
	beginShape();
	vertex(370, 762); vertex(384, 758); vertex(392, 784); vertex(430, 760);
	vertex(466, 790); vertex(460, 832); vertex(432, 826); vertex(410, 850);
	vertex(386, 832); vertex(370, 872); vertex(354, 832); vertex(330, 850);
	vertex(308, 826); vertex(280, 832); vertex(274, 790); vertex(310, 760);
	vertex(348, 784); vertex(356, 758);
	endShape(CLOSE);

	drawFrontHead();

	pop();
}

// cowl, face mask, eyes and chin seen from the front
function drawFrontHead() {
	// the cowl is a function because its outline is drawn again on top
	var cowl = function () {
		beginShape();
		vertex(150, 285);
		bezierVertex(145, 200, 125, 130, 105, 112);
		bezierVertex(80, 140, 50, 300, 48, 470);
		bezierVertex(48, 620, 200, 712, 370, 712);
		bezierVertex(540, 712, 692, 620, 692, 470);
		bezierVertex(690, 300, 660, 140, 635, 112);
		bezierVertex(615, 130, 595, 200, 590, 285);
		bezierVertex(530, 235, 450, 215, 370, 215);
		bezierVertex(290, 215, 210, 235, 150, 285);
		endShape(CLOSE);
	};
	stroke(0); strokeWeight(22); fill(BLUE);
	cowl();

	// black face mask
	noStroke(); fill(0);
	ellipse(370, 485, 455, 380);
	rect(145, 460, 450, 203);

	// eyes
	fill(255);
	both(function () {
		beginShape();
		vertex(150, 508);
		bezierVertex(190, 505, 235, 515, 266, 532);
		vertex(250, 566);
		bezierVertex(210, 572, 175, 572, 160, 568);
		endShape(CLOSE);
	});

	// chin
	fill(SKIN);
	beginShape();
	vertex(160, 650);
	vertex(212, 598);
	bezierVertex(270, 614, 330, 628, 370, 628);
	bezierVertex(410, 628, 470, 614, 528, 598);
	vertex(580, 650);
	bezierVertex(540, 735, 200, 710, 160, 650);
	endShape(CLOSE);

	// cowl outline again on top
	noFill(); stroke(0); strokeWeight(22);
	cowl();
}

// ---------------------------------------------------------------
// Side view: walking or jumping, facing left (1) or right (-1)
// ---------------------------------------------------------------
function drawSide(facing, jumping) {
	startFigure(facing);

	// cape flowing out behind
	fill(BLUE);
	push();
	translate(0, -60);
	beginShape();
	vertex(430, 780);
	bezierVertex(540, 790, 620, 900, 640, 1000);
	bezierVertex(650, 1050, 650, 1080, 650, 1100);
	bezierVertex(600, 1095, 540, 1070, 480, 1040);
	vertex(430, 1040);
	endShape(CLOSE);
	pop();

	// far ear (behind the head)
	beginShape();
	vertex(380, 270);
	bezierVertex(390, 200, 410, 150, 440, 125);
	bezierVertex(470, 160, 500, 210, 520, 285);
	endShape(CLOSE);

	// legs: the back leg is the same in every pose, the front leg changes
	if (jumping) {
		push(); translate(-570, 650); rotate(-0.8);
		rect(310, 1110, 190, 100, 45);
		pop();
	} else {
		rect(310, 1135, 190, 100, 45);
	}
	push(); translate(485, 40); rotate(0.45);
	rect(170, 1070, 190, 100, 45);
	pop();

	// trunks
	fill(GRAY);
	if (jumping) {
		push(); translate(-570, 650); rotate(-0.8);
		rect(330, 930, 150, 190, 30);
		pop();
	} else {
		rect(330, 960, 150, 190, 20);
	}
	push(); translate(390, 0); rotate(0.4);
	rect(250, 900, 150, jumping ? 200 : 190, 20);
	pop();

	// blue underwear band under the belt
	noStroke(); fill(BLUE);
	beginShape();
	vertex(272, 952); vertex(468, 952); vertex(468, 978);
	bezierVertex(430, 985, 400, 990, 370, 1005);
	bezierVertex(340, 990, 310, 985, 272, 978);
	endShape(CLOSE);
	stroke(0); strokeWeight(9); noFill();
	beginShape();
	vertex(272, 978);
	bezierVertex(310, 985, 340, 990, 370, 1005);
	bezierVertex(400, 990, 430, 985, 468, 978);
	endShape();

	// torso
	strokeWeight(22); fill(GRAY);
	beginShape();
	vertex(285, 712); vertex(455, 712); vertex(480, 955); vertex(262, 955);
	endShape(CLOSE);

	// belt with the buckle at the front
	fill(0); noStroke();
	rect(262, 906, 220, 54);
	fill(YEL);
	for (var x = 300; x < 470; x += 41) {
		rect(x, 914, 30, 38);
	}
	stroke(0); strokeWeight(8); fill(YEL);
	rect(246, 904, 50, 58, 4);
	noFill(); strokeWeight(7);
	rect(258, 918, 26, 30);

	// walking: the arm is in front of the body but behind the head
	// jumping: the arm is drawn last so it is in front of everything
	if (!jumping) drawSideArm(false);
	drawSideHead();
	if (jumping) drawSideArm(true);

	pop();
}

// blue fist with a grey sleeve; raised = swung up for the jump
function drawSideArm(raised) {
	stroke(0); strokeWeight(22); fill(BLUE);
	push();
	if (raised) { translate(1100, 350); rotate(1.5); }
	circle(180, 990, 120);
	push();
	translate(570, -40);
	rotate(0.7);
	fill(GRAY);
	rect(322, 740, 106, 270, 40);
	pop();
	pop();
}

// cowl, face mask, eye and chin seen from the side
function drawSideHead() {
	// the cowl is a function because its outline is drawn again on top
	var cowl = function () {
		beginShape();
		vertex(290, 262);
		bezierVertex(280, 200, 300, 140, 330, 112);
		bezierVertex(380, 150, 430, 200, 450, 262);
		bezierVertex(600, 280, 680, 400, 670, 520);
		bezierVertex(660, 650, 540, 712, 400, 712);
		bezierVertex(250, 712, 130, 660, 100, 540);
		bezierVertex(80, 440, 150, 330, 290, 262);
		endShape(CLOSE);
	};
	stroke(0); strokeWeight(22); fill(BLUE);
	cowl();

	// black face mask
	noStroke(); fill(0);
	ellipse(255, 495, 330, 350);
	rect(268, 460, 151, 239);

	// eye
	fill(255);
	beginShape();
	vertex(135, 535); vertex(262, 503); vertex(255, 545); vertex(150, 565);
	endShape(CLOSE);

	// chin
	fill(SKIN);
	beginShape();
	vertex(114, 600);
	bezierVertex(180, 625, 300, 630, 370, 615);
	vertex(400, 691);
	bezierVertex(350, 715, 200, 675, 160, 650);
	endShape(CLOSE);

	// cowl outline again on top
	noFill(); stroke(0); strokeWeight(22);
	cowl();
}