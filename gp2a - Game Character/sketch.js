var gameChar_x = 0;
var gameChar_y = 0;

// colours used by the character
var BLUE = '#0b5a7e', GRAY = '#9b9b9d', YEL = '#f8c610', SKIN = '#fbc99a';

function setup() {
	createCanvas(400, 600);
}

function draw() {
	background(255);

	// 1. Standing, facing frontwards
	stroke(100);
	noFill();
	rect(20, 60, 50, 80);
	noStroke();
	fill(0);
	text("1. standing front facing", 20, 160);

	gameChar_x = 45;
	gameChar_y = 137;
	drawStandingFront(false);

	// 2. Jumping facing forwards
	stroke(100);
	noFill();
	rect(220, 60, 50, 80);
	noStroke();
	fill(0);
	text("2. jumping facing forwards", 220, 160);

	gameChar_x = 245;
	gameChar_y = 137;
	drawStandingFront(true);

	// 3. Walking, turned left
	stroke(100);
	noFill();
	rect(20, 260, 50, 80);
	noStroke();
	fill(0);
	text("3. Walking left", 20, 360);

	gameChar_x = 45;
	gameChar_y = 337;
	drawWalkingLeft();

	// 4. Walking, turned right
	stroke(100);
	noFill();
	rect(220, 260, 50, 80);
	noStroke();
	fill(0);
	text("4. Walking right", 220, 360);

	gameChar_x = 245;
	gameChar_y = 337;
	drawWalkingRight();

	// 5. Jumping right
	stroke(100);
	noFill();
	rect(20, 460, 50, 80);
	noStroke();
	fill(0);
	text("5. Jumping to the right", 20, 560);

	gameChar_x = 45;
	gameChar_y = 537;
	drawJumpingRight();

	// 6. Jumping to the left
	stroke(100);
	noFill();
	rect(220, 460, 50, 80);
	noStroke();
	fill(0);
	text("6. Jumping to the left", 220, 560);

	gameChar_x = 245;
	gameChar_y = 537;
	drawJumpingLeft();

	// Coordinate tracker overlay (keep this last)
	showMouseCoords();
}

// ---------------------------------------------------------------
// Mouse coordinate overlay
// ---------------------------------------------------------------
function showMouseCoords() {
	if (mouseX >= 0 && mouseX <= width && mouseY >= 0 && mouseY <= height) {
		var x = int(mouseX);
		var y = int(mouseY);
		var label = '(' + x + ', ' + y + ')';

		push();
		stroke(0, 60);
		strokeWeight(1);
		line(mouseX, 0, mouseX, height);
		line(0, mouseY, width, mouseY);

		textSize(12);
		textFont('monospace');
		var boxW = textWidth(label) + 10;
		var offsetX = mouseX > width - boxW - 15 ? -(boxW + 10) : 12;
		var offsetY = mouseY < 25 ? 20 : -10;

		noStroke();
		fill(0, 180);
		rect(mouseX + offsetX - 4, mouseY + offsetY - 13, boxW, 18, 4);

		fill(255);
		text(label, mouseX + offsetX + 1, mouseY + offsetY);
		pop();
	}
}

// ---------------------------------------------------------------
// Shared helpers
// ---------------------------------------------------------------
function mirrored(fn) {
	push();
	translate(740, 0);
	scale(-1, 1);
	fn();
	pop();
}

function headPath() {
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
}

// ---------------------------------------------------------------
// Character: front facing (standing, or jumping if jumping == true)
// ---------------------------------------------------------------
function drawStandingFront(jumping) {
	push();
	// when jumping: a little smaller and lifted off the ground
	translate(gameChar_x, gameChar_y - (jumping ? 8 : 0));
	scale(jumping ? 0.066 : 0.074);
	translate(-370, -1146);

	stroke(0); strokeWeight(22); strokeJoin(ROUND);

	// cape
	fill(BLUE);
	var cape = function () {
		beginShape();
		vertex(250, 790);
		bezierVertex(120, 815, 50, 900, 48, 1000);
		bezierVertex(48, 1045, 54, 1075, 62, 1100);
		bezierVertex(105, 1092, 140, 1068, 190, 1040);
		vertex(250, 1040);
		endShape(CLOSE);
	};
	cape();
	mirrored(cape);

	// legs (tuck up when jumping)
	fill(BLUE);
	var legLift = jumping ? 30 : 0;
	rect(170, 1070 - legLift, 190, 100, 45);
	rect(378, 1070 - legLift, 190, 100, 45);

	// trunks
	fill(GRAY);
	rect(170, 950, 400, 130, 20);

	// blue underwear band under the belt
	noStroke();
	fill(BLUE);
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
	strokeWeight(18);
	line(370, 1015, 370, 1070);

	// arms (swing up around the shoulder when jumping)
	stroke(0); strokeWeight(22); fill(BLUE);
	var arm = function () {
		beginShape();
		vertex(280, 780);
		vertex(118, 790);
		bezierVertex(80, 790, 40, 875, 58, 912);
		bezierVertex(78, 945, 135, 945, 200, 930);
		endShape(CLOSE);
	};
	var armPose = function () {
		push();
		translate(200, 800);
		rotate(jumping ? 0.75 : 0);
		translate(-200, -800);
		arm();
		pop();
	};
	armPose();
	mirrored(armPose);

	// torso
	fill(GRAY);
	beginShape();
	vertex(225, 710); vertex(515, 710); vertex(565, 955); vertex(175, 955);
	endShape(CLOSE);

	// shoulders
	var shoulder = function () {
		beginShape();
		vertex(100, 792); vertex(222, 710); vertex(200, 805); vertex(180, 848);
		endShape(CLOSE);
	};
	shoulder();
	mirrored(shoulder);

	// belt
	fill(0); noStroke();
	rect(165, 906, 410, 54);
	fill(YEL);
	for (var x = 170; x < 575; x += 41) {
		if (x > 320 && x < 410) continue;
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

	// cowl
	stroke(0); strokeWeight(22); fill(BLUE);
	headPath();

	// black face mask
	noStroke(); fill(0);
	ellipse(370, 485, 455, 380);
	rect(145, 460, 450, 203);

	// eyes
	fill(255);
	var eye = function () {
		beginShape();
		vertex(150, 508);
		bezierVertex(190, 505, 235, 515, 266, 532);
		vertex(250, 566);
		bezierVertex(210, 572, 175, 572, 160, 568);
		endShape(CLOSE);
	};
	eye();
	mirrored(eye);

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
	headPath();

	pop();
}

// ---------------------------------------------------------------
// Character: side profile (faces left; flipped for right)
// ---------------------------------------------------------------
function drawWalkingLeft() {
	push();
	translate(gameChar_x, gameChar_y);
	scale(0.074);
	translate(-370, -1146);
	drawProfile(false);
	pop();
}

function drawWalkingRight() {
	push();
	translate(gameChar_x, gameChar_y);
	scale(-0.074, 0.074);               // negative x scale flips to face right
	translate(-370, -1146);
	drawProfile(false);
	pop();
}

function drawJumpingLeft() {
	push();
	translate(gameChar_x, gameChar_y - 8);   // lifted off the ground
	scale(0.066);
	translate(-370, -1146);
	drawProfile(true);
	pop();
}

function drawJumpingRight() {
	push();
	translate(gameChar_x, gameChar_y - 8);
	scale(-0.066, 0.066);
	translate(-370, -1146);
	drawProfile(true);
	pop();
}

function profileHead() {
	beginShape();
	vertex(290, 262);
	bezierVertex(280, 200, 300, 140, 330, 112);
	bezierVertex(380, 150, 430, 200, 450, 262);
	bezierVertex(600, 280, 680, 400, 670, 520);
	bezierVertex(660, 650, 540, 712, 400, 712);
	bezierVertex(250, 712, 130, 660, 100, 540);
	bezierVertex(80, 440, 150, 330, 290, 262);
	endShape(CLOSE);
}

function drawProfile(jumping) {
	stroke(0); strokeWeight(22); strokeJoin(ROUND);

	// cape flowing out behind
	fill(BLUE);
	beginShape();
	vertex(430, 780);
	bezierVertex(540, 790, 620, 900, 640, 1000);
	bezierVertex(650, 1050, 650, 1080, 650, 1100);
	bezierVertex(600, 1095, 540, 1070, 480, 1040);
	vertex(430, 1040);
	endShape(CLOSE);

	// far ear (behind the head)
	beginShape();
	vertex(380, 270);
	bezierVertex(390, 200, 410, 150, 440, 125);
	bezierVertex(470, 160, 500, 210, 520, 285);
	endShape(CLOSE);

	// legs
	fill(BLUE);
	if (jumping) {
		// both legs tucked up
		rect(350, 1030, 170, 100, 45);
		rect(200, 1040, 190, 100, 45);
	} else {
		// stride: back leg raised, front leg forward
		rect(345, 1050, 170, 100, 45);
		rect(215, 1070, 180, 100, 45);
	}

	// trunks
	fill(GRAY);
	rect(262, 950, 220, 130, 20);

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

	// arm (swings forward and up when jumping), grey shoulder on top
	strokeWeight(22); fill(BLUE);
	push();
	if (jumping) {
		translate(375, 800);
		rotate(2.3);
		translate(-375, -800);
	}
	rect(332, 790, 86, 155, 40);
	pop();
	fill(GRAY);
	rect(322, 740, 106, 90, 40);

	// head (cowl) with the ear pointing up
	fill(BLUE);
	profileHead();

	// black face mask
	noStroke(); fill(0);
	ellipse(255, 495, 330, 350);

	// eye
	fill(255);
	beginShape();
	vertex(135, 535); vertex(262, 503); vertex(255, 545); vertex(150, 565);
	endShape(CLOSE);

	// chin
	fill(SKIN);
	beginShape();
	vertex(112, 600);
	bezierVertex(180, 625, 300, 630, 400, 605);
	vertex(430, 640);
	bezierVertex(380, 715, 200, 705, 120, 650);
	endShape(CLOSE);

	// cowl outline again on top
	noFill(); stroke(0); strokeWeight(22);
	profileHead();
}