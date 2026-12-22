/*

The Game Project

2b - using variables

*/

var floorPos_y;

var gameChar_x;
var gameChar_y;

var treePos_x;
var treePos_y;

var canyon;
var collectable;

var mountain;
var cloud;

// ---- night city background ----
var BACK = '#302f5f', MID = '#2a2a55', FRONT = '#212147', GROUND = '#1c1c3c', SIGN = '#26264d';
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

	treePos_x = 860;
	treePos_y = floorPos_y;   // the lamp stands on the ground

	canyon = { x_pos: 600, width: 110 };
	collectable = { x_pos: 655, y_pos: 440, size: 70 };   // floats above the canyon
	mountain = { x_pos: 40, y_pos: floorPos_y, width: 320, height: 380 };
	cloud = { x_pos: 780, y_pos: 95, size: 130 };
}

function draw() {
	noStroke();

	// background: sky, stars and moon
	drawSky();
	drawStars();
	drawMoon();

	// scenery (the mountain is behind the city, so it is behind the tree too)
	drawCloud();
	drawMountain();

	// the city and the ground strip
	drawBackTowers();
	drawMidLayer();
	drawFrontBuildings();

	// things standing on the ground
	drawCanyon();
	drawTree();

	// collectable: in front of everything except the character
	drawCollectable();

	// game character: drawn last so it is in front of everything
	drawFront(false);
}

function mousePressed() {
	// the character appears where you click (bottom centre of the character)
	gameChar_x = mouseX;
	gameChar_y = mouseY;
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

// two peaks: x_pos / y_pos is the bottom left corner of the mountain
function drawMountain() {
	noStroke();
	fill('#3a3970');
	triangle(mountain.x_pos, mountain.y_pos,
		mountain.x_pos + mountain.width * 0.5, mountain.y_pos - mountain.height,
		mountain.x_pos + mountain.width, mountain.y_pos);
	triangle(mountain.x_pos + mountain.width * 0.55, mountain.y_pos,
		mountain.x_pos + mountain.width * 0.8, mountain.y_pos - mountain.height * 0.65,
		mountain.x_pos + mountain.width * 1.1, mountain.y_pos);
}

// x_pos / y_pos is the centre of the cloud, size is its width
function drawCloud() {
	noStroke();
	fill('#34346a');
	ellipse(cloud.x_pos, cloud.y_pos, cloud.size, cloud.size * 0.35);
	ellipse(cloud.x_pos - cloud.size * 0.25, cloud.y_pos + cloud.size * 0.04, cloud.size * 0.5, cloud.size * 0.3);
	ellipse(cloud.x_pos + cloud.size * 0.25, cloud.y_pos + cloud.size * 0.04, cloud.size * 0.5, cloud.size * 0.3);
	ellipse(cloud.x_pos, cloud.y_pos - cloud.size * 0.1, cloud.size * 0.45, cloud.size * 0.3);
}


// ===============================================================
// TREE (street lamp)
// ===============================================================

// treePos_x, treePos_y = bottom centre of the lamp's base
function drawTree() {
	push();
	translate(treePos_x, treePos_y);
	scale(treeScale);
	translate(-144.5, -356);      // the lamp is drawn in a 210 x 370 space: move its base to the origin

	noStroke();
	fill(0);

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
	stroke(0);
	strokeWeight(15);
	strokeCap(SQUARE);
	bezier(144, 102, 144, 62, 128, 46, 98, 42);

	// lamp head, tilted: yellow light strip underneath, black shade on top
	noStroke();
	push();
	translate(70, 35);
	rotate(0.33);
	fill('#f8c610');
	rect(-38, 3, 76, 8, 3);
	fill(0);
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
	tall(510, 238, 62);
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
	sign(36, 300, 84, 36);
	sign(402, 222, 70, 34);
	sign(508, 336, 64, 30);
	sign(730, 268, 66, 28);
	sign(912, 302, 88, 30);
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

// dark buildings at the front, and the ground strip
function drawFrontBuildings() {
	push();
	translate(0, -LIFT);                              // raise the whole front row
	fill(FRONT);
	rect(0, 478, 85, 100); rect(30, 458, 34, 24);
	rect(100, 452, 115, 130); rect(110, 428, 56, 28);
	rect(236, 462, 110, 120); rect(322, 448, 12, 16);
	rect(385, 480, 150, 100);
	rect(560, 470, 110, 110); rect(600, 446, 56, 28);
	rect(700, 484, 125, 100);
	rect(845, 468, 100, 112); rect(870, 440, 50, 32);

	sign(412, 432, 104, 44);                          // big billboard above the middle block
	pop();

	fill(GROUND);
	rect(0, floorPos_y, width, height - floorPos_y);
}

// billboard with two thin legs
function sign(x, y, w, h) {
	fill(SIGN);
	rect(x, y, w, h);
	stroke(SIGN); strokeWeight(2);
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