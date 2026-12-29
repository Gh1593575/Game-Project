/*

The Game Project

Side scrolling game

*/

var gameChar_x;
var gameChar_y;
var floorPos_y;

// interaction variables
var isLeft = false;
var isRight = false;
var isFalling = false;
var isPlummeting = false;

var trees_x;          // x position of each tree (street lamp)

var canyon;
var collectable;

var mountains;        // array of mountain objects
var clouds;           // array of cloud objects

var cameraPosX = 0;   // how far the world has scrolled

// ---- night city background ----
var BACK = '#302f5f', MID = '#2a2a55', FRONT = '#212147', GROUND = '#38335c', KERB = '#6b6494', LAMP = '#736c9c';
var HAZE_END = 440;      // y where the bright haze behind the buildings ends
var LIFT = 50;           // how far the front row of buildings is raised

// ---- game character ----
var BLUE = '#0b5a7e', GRAY = '#9b9b9d', YEL = '#f8c610', SKIN = '#fbc99a';
var charScale = 0.1;     // overall size of the character: change this one number to resize it

// ---- tree (street lamp) ----
var treeScale = 0.75;    // overall size of the lamp

// ---- collectable (bat emblem) ----
var YELLOW = '#fff200';
var BLACK = '#000000';

function setup() {
	createCanvas(1024, 576);
	floorPos_y = 514; //NB. we are now using a variable for the floor position (top of the ground strip)

	//NB. We are now using the built in variables height and width
	gameChar_x = width / 2;
	gameChar_y = floorPos_y;

	trees_x = [-300, 150, 420, 860, 1300, 1750];

	canyon = { x_pos: 600, width: 70 };
	collectable = { x_pos: 635, y_pos: 420, size: 70, isFound: false };   // jump the canyon to get it
	mountains = [
		{ x_pos: -600, y_pos: floorPos_y, width: 300, height: 340 },
		{ x_pos: 40, y_pos: floorPos_y, width: 320, height: 380 },
		{ x_pos: 1150, y_pos: floorPos_y, width: 260, height: 300 }
	];

	clouds = [
		makeCloud(-350, 110, 200),
		makeCloud(150, 130, 160),
		makeCloud(780, 95, 220),
		makeCloud(1350, 80, 280)
	];
}

function draw() {
	///////////DRAWING CODE//////////

	noStroke();

	// keep the character in the centre of the screen
	cameraPosX = gameChar_x - width / 2;

	// the sky, stars and moon are far away, so they do not scroll
	drawSky();
	drawStars();
	drawMoon();

	// everything between push() and pop() scrolls with the camera
	push();
	translate(-cameraPosX, 0);

	drawClouds();
	drawMountains();
	drawCity();

	// ground
	fill(GROUND);
	rect(cameraPosX, floorPos_y, width, height - floorPos_y);
	fill(KERB);                                    // edge of the pavement
	rect(cameraPosX, floorPos_y, width, 5);

	drawCanyon();

	for (var i = 0; i < trees_x.length; i++) {
		drawTree(trees_x[i]);
	}

	// only draw the collectable if it has not been found
	if (collectable.isFound == false) {
		drawCollectable();
	}

	//the game character
	if (isLeft && isFalling) {
		// jumping left
		drawSide(1, true);
	}
	else if (isRight && isFalling) {
		// jumping right
		drawSide(-1, true);
	}
	else if (isLeft) {
		// walking left
		drawSide(1, false);
	}
	else if (isRight) {
		// walking right
		drawSide(-1, false);
	}
	else if (isFalling || isPlummeting) {
		// jumping facing forwards
		drawFront(true);
	}
	else {
		// standing front facing
		drawFront(false);
	}

	pop();

	///////////INTERACTION CODE//////////

	// move left and right
	if (isLeft) {
		gameChar_x -= 4;
	}
	if (isRight) {
		gameChar_x += 4;
	}

	// gravity
	if (gameChar_y < floorPos_y) {
		gameChar_y += 4;
		isFalling = true;
	}
	else {
		isFalling = false;
	}

	// pick up the collectable (gameChar_y - 50 is the middle of the character)
	if (dist(gameChar_x, gameChar_y - 50, collectable.x_pos, collectable.y_pos) < 40) {
		collectable.isFound = true;
	}

	// over the canyon and on the ground
	if (gameChar_x > canyon.x_pos && gameChar_x < canyon.x_pos + canyon.width && gameChar_y >= floorPos_y) {
		isPlummeting = true;
		isLeft = false;     // stop any key that is still held down
		isRight = false;
	}

	// fall down the canyon
	if (isPlummeting) {
		gameChar_y += 8;
	}
}

function keyPressed() {
	// keyCode 65 = a, 68 = d, 87 = w (works with Caps Lock on too)
	if (keyCode == 65 && !isPlummeting) {
		isLeft = true;
	}
	if (keyCode == 68 && !isPlummeting) {
		isRight = true;
	}
	// jump, but only when not already in the air
	if (keyCode == 87 && !isFalling && !isPlummeting) {
		gameChar_y -= 100;
	}
}

function keyReleased() {
	if (keyCode == 65) {
		isLeft = false;
	}
	if (keyCode == 68) {
		isRight = false;
	}
}

// ===============================================================
// CANYON, MOUNTAIN, CLOUD (simple versions, replace with your own if you like)
// ===============================================================

// gap in the ground: x_pos is the left edge, width is how wide it is
function drawCanyon() {
	noStroke();
	fill('#07071a');                                                // the empty gap
	rect(canyon.x_pos, floorPos_y, canyon.width, height - floorPos_y);
	fill('#16163f');                                                // lit left wall
	rect(canyon.x_pos, floorPos_y, 8, height - floorPos_y);
}

// each mountain has two peaks: x_pos / y_pos is its bottom left corner
function drawMountains() {
	noStroke();
	fill('#3a3970');

	for (var i = 0; i < mountains.length; i++) {
		var m = mountains[i];
		triangle(m.x_pos, m.y_pos,
			m.x_pos + m.width * 0.5, m.y_pos - m.height,
			m.x_pos + m.width, m.y_pos);
		triangle(m.x_pos + m.width * 0.55, m.y_pos,
			m.x_pos + m.width * 0.8, m.y_pos - m.height * 0.65,
			m.x_pos + m.width * 1.1, m.y_pos);
	}
}

// builds one fluffy cloud object; size is its rough width
function makeCloud(x, y, size) {
	var scl = size / 220;
	var puffs = [];
	var n = floor(random(8, 14));

	for (var i = 0; i < n; i++) {
		var t = i / (n - 1);
		var bulge = sin(t * PI);   // bigger and higher in the middle
		puffs.push({
			px: (t - 0.5) * size + random(-15, 15) * scl,
			py: random(-18, 12) * scl - bulge * 20 * scl,
			d: random(50, 90) * scl * (0.6 + bulge * 0.6),
			a: random(70, 255)
		});
	}

	return { x_pos: x, y_pos: y, size: size, speed: random(0.1, 0.5) * scl, puffs: puffs };
}

function drawClouds() {
	noStroke();

	for (var i = 0; i < clouds.length; i++) {
		var c = clouds[i];

		for (var j = 0; j < c.puffs.length; j++) {
			var p = c.puffs[j];
			fill(90, 90, 150, p.a);   // soft purple for the night sky
			circle(c.x_pos + p.px, c.y_pos + p.py, p.d);
		}

		// drift right, and wrap around at the end of the world
		c.x_pos += c.speed;
		if (c.x_pos - c.size > 2200) {
			c.x_pos = -800;
		}
	}
}

// ===============================================================
// TREE (street lamp)
// ===============================================================

// soft yellow light from the lamp head down to the street
// (uses the same coordinates as the lamp, so it moves and scales with it)
function drawLampLight() {
	// three see-through layers, leaning left so no light passes the pole
	fill(255, 220, 90, 22);
	quad(32, 34, 100, 57, 118, 356, -90, 356);
	quad(42, 37, 90, 54, 85, 356, -62, 356);
	quad(52, 41, 80, 50, 52, 356, -34, 356);
}

// x = centre of the lamp's base, which stands on the floor
function drawTree(x) {
	push();
	translate(x, floorPos_y);
	scale(treeScale);
	translate(-144.5, -356);      // the lamp is drawn in a 210 x 370 space: move its base to the origin

	noStroke();

	drawLampLight();

	fill(LAMP);

	// base (a trapezoid, wider at the bottom)
	quad(130, 335, 158, 335, 168, 356, 121, 356);

	// thick lower column
	rect(128, 215, 32, 122);

	// thin pole
	rect(136, 105, 16, 114);

	// collar near the top of the pole
	rect(128, 98, 32, 8);
	rect(131, 104, 26, 5);

	// curved neck bending over to the left
	noFill();
	stroke(LAMP);
	strokeWeight(15);
	strokeCap(SQUARE);
	bezier(144, 102, 144, 62, 128, 46, 98, 42);

	// lamp head, tilted: yellow light strip underneath, metal shade on top
	noStroke();
	push();
	translate(70, 35);
	rotate(0.33);
	fill('#f8c610');
	rect(-38, 3, 76, 8, 3);
	fill(LAMP);
	rect(-42, -12, 84, 18, 10);
	pop();

	pop();
}

// ===============================================================
// COLLECTABLE (bat emblem)
// ===============================================================

// x_pos / y_pos = centre of the emblem, size = its width
function drawCollectable() {
	push();
	translate(collectable.x_pos, collectable.y_pos);
	scale(collectable.size / 802);    // the emblem is drawn 802 units wide
	translate(-429, -295);            // move the emblem's centre to the origin
	noStroke();

	// oval: black border, yellow ring, black centre
	fill(BLACK);
	ellipse(429, 295, 802, 500);
	fill(YELLOW);
	ellipse(429, 295, 758, 460);
	fill(BLACK);
	ellipse(430, 301, 687, 378);

	// notch between the ears, then the bat's head with its two pointed ears
	fill(YELLOW);
	rect(379, 96, 100, 38);
	bothBat(headHalf);

	// yellow shapes on top: the lobes also trim the outer edge of each ear
	bothBat(topLobe);
	bothBat(bottomWing);

	pop();
}

// left half of the bat's head: ear tip, scooped inner edge of the ear, flat top of the head
function headHalf() {
	fill(BLACK);
	beginShape();
	vertex(383, 98);                              // ear tip
	bezierVertex(386, 118, 396, 130, 408, 134);   // scooped inner edge of the ear
	vertex(431, 134);                             // flat middle (overlaps its mirror by 2 units)
	vertex(431, 170);
	vertex(360, 170);                             // outer part is trimmed by the lobe
	vertex(360, 134);
	endShape(CLOSE);
}

// draws a shape once, then again mirrored around the emblem's centre line (x = 429)
function bothBat(shape) {
	shape();
	push();
	translate(858, 0);
	scale(-1, 1);
	shape();
	pop();
}

// rounded yellow lobe at the top (left side)
function topLobe() {
	fill(YELLOW);
	beginShape();
	vertex(383, 98);
	bezierVertex(380, 150, 372, 200, 350, 225);
	bezierVertex(330, 245, 285, 240, 268, 210);
	bezierVertex(255, 180, 275, 140, 300, 115);
	vertex(300, 98);
	endShape(CLOSE);
}

// scalloped yellow wing at the bottom (left side)
function bottomWing() {
	fill(YELLOW);
	beginShape();
	vertex(245, 457);
	bezierVertex(228, 435, 205, 412, 213, 388);
	bezierVertex(222, 358, 262, 350, 285, 370);
	bezierVertex(298, 382, 302, 395, 305, 402);
	bezierVertex(310, 378, 330, 362, 355, 368);
	bezierVertex(380, 376, 395, 405, 408, 438);
	bezierVertex(417, 458, 423, 472, 430, 487);
	vertex(430, 505);
	vertex(250, 490);
	endShape(CLOSE);
}

// ===============================================================
// BACKGROUND (night city)
// ===============================================================

// sky: dark navy at the top, bright haze near the horizon
function drawSky() {
	var stops = [[0, '#12122b'], [200, '#1b1b3d'], [290, '#55556b'], [370, '#9a9aa8'], [HAZE_END, '#e6e6ec']];
	for (var y = 0; y <= HAZE_END + 2; y++) {
		var c = color(stops[stops.length - 1][1]);
		for (var i = 0; i < stops.length - 1; i++) {
			if (y >= stops[i][0] && y <= stops[i + 1][0]) {
				c = lerpColor(color(stops[i][1]), color(stops[i + 1][1]), (y - stops[i][0]) / (stops[i + 1][0] - stops[i][0]));
			}
		}
		stroke(c);
		line(0, y, width, y);
	}
	noStroke();
}

// stars: denser at the top, fading towards the horizon
function drawStars() {
	randomSeed(7);
	for (var i = 0; i < 320; i++) {
		var y = pow(random(), 1.6) * 400;
		fill(255, map(y, 0, 400, 255, 90));
		ellipse(random(width), y, random(1.2, 2.6));
	}
}

// big moon with a soft glow
function drawMoon() {
	var cx = 512, cy = 215, r = 150;
	var g = drawingContext.createRadialGradient(cx, cy, r - 3, cx, cy, r + 80);
	g.addColorStop(0, 'rgba(255,255,255,0.75)');
	g.addColorStop(0.25, 'rgba(255,255,255,0.35)');
	g.addColorStop(1, 'rgba(255,255,255,0)');
	drawingContext.fillStyle = g;
	ellipse(cx, cy, (r + 80) * 2);
	fill(255);
	ellipse(cx, cy, r * 2);
}

// repeats the skyline side by side, drawing only the two copies on screen
function drawCity() {
	var first = floor(cameraPosX / width);

	for (var i = first; i <= first + 1; i++) {
		push();
		translate(i * width, 0);
		drawBackTowers();
		drawMidLayer();
		drawFrontBuildings();
		pop();
	}
}

// tall towers at the back; the middle one has a chamfered roof
function drawBackTowers() {
	fill(BACK);
	var tall = function (x, top, w) { rect(x, top, w, floorPos_y - top); };

	// towers with a ledge on the roof (the ledge sticks out to the right)
	var ledge = function (x, top, w) {
		tall(x, top + 14, w);
		quad(x, top + 14, x + 10, top, x + w + 14, top, x + w + 14, top + 14);
	};
	ledge(30, 235, 95);
	ledge(600, 292, 66);
	ledge(305, 255, 62);       // tower filling the gap between the dome and the tall tower

	tall(150, 285, 58);
	fill(MID);              // same colour as the block in front
	tall(510, 238, 62);
	fill(BACK);
	tall(725, 205, 72);
	tall(822, 262, 58);
	tall(905, 222, 95);

	// tallest tower with a chamfered roof
	tall(407, 176, 83);
	beginShape();
	vertex(395, 150); vertex(472, 150); vertex(490, 164);
	vertex(490, 178); vertex(395, 178);
	endShape(CLOSE);

	// billboards on the towers
	sign(36, 300, 84, 36, BACK);
	sign(402, 222, 70, 34, BACK);
	sign(510, 336, 62, 30, MID);
	sign(730, 268, 66, 28, BACK);
	sign(912, 302, 88, 30, BACK);
}

// middle layer: lower blocks, a solid base and the two domed buildings
function drawMidLayer() {
	fill(MID);
	rect(0, HAZE_END, width, height - HAZE_END);     // where the haze stops

	rect(34, 345, 88, 200);
	rect(300, 350, 72, 200);   // block under the new tower
	rect(398, 262, 76, 280);
	rect(505, 372, 70, 170);
	rect(722, 306, 78, 230);
	rect(905, 336, 92, 200);

	dome(242, 345, 60, 150, 48, 52, 48);              // left dome with a spire
	dome(668, 376, 44, 120, 40, 42, 30);              // smaller dome on the right
}

// a building with a dome and a thin spire
function dome(cx, domeY, bodyW, bodyH, domeW, domeH, spireH) {
	fill(MID);
	rect(cx - bodyW / 2, domeY, bodyW, bodyH);
	arc(cx, domeY, domeW, domeH * 2, PI, TWO_PI);
	stroke(MID); strokeWeight(2);
	line(cx, domeY - domeH, cx, domeY - domeH - spireH * 0.5);
	noStroke();
}

// dark buildings at the front
function drawFrontBuildings() {
	push();
	translate(0, -LIFT);                              // raise the whole front row
	fill(FRONT);
	rect(0, 478, 85, 100);
	rect(30, 458, 34, 24);
	rect(100, 452, 115, 130); rect(110, 428, 56, 28);
	rect(236, 462, 110, 120); rect(322, 448, 12, 16);
	rect(385, 480, 150, 100);
	rect(560, 470, 110, 110); rect(600, 446, 56, 28);
	rect(700, 484, 125, 100);
	rect(845, 468, 100, 112); rect(870, 440, 50, 32);

	sign(412, 432, 104, 44, FRONT);                          // big billboard above the middle block
	pop();
}

// billboard with two thin legs
function sign(x, y, w, h, colour) {
	fill(colour);
	rect(x, y, w, h);
	stroke(colour); strokeWeight(2);
	line(x + 8, y + h, x + 8, y + h + 10);
	line(x + w - 8, y + h, x + w - 8, y + h + 10);
	noStroke();
}

// ===============================================================
// GAME CHARACTER (front facing)
//
// drawFront(jumping) draws the character with its bottom centre at
// (gameChar_x, gameChar_y), sized by charScale.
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