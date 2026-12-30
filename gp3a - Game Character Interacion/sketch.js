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

// jumping
var velocityY = 0;       // vertical speed, negative means moving up
var JUMP_SPEED = 11;     // bigger = higher jump
var GRAVITY = 0.6;       // bigger = heavier character

var trees_x;          // x position of each tree (street lamp)

var canyon;
var collectables;     // array of collectable objects

var clouds;           // array of cloud objects

var cameraPosX = 0;   // how far the world has scrolled

// ---- night city background ----
var BACK = '#4D527B', MID = '#31355C', FRONT = '#1E213D', GROUND = '#16192B', KERB = '#525A78', LAMP = '#3A4152', LAMP_OUTLINE = '#525A78';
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
	collectables = [
		{ x_pos: -450, y_pos: 380, size: 70, isFound: false },
		{ x_pos: -150, y_pos: 460, size: 70, isFound: false },
		{ x_pos: 260, y_pos: 460, size: 70, isFound: false },
		{ x_pos: 635, y_pos: 385, size: 70, isFound: false },   // over the canyon
		{ x_pos: 960, y_pos: 380, size: 70, isFound: false },
		{ x_pos: 1150, y_pos: 460, size: 70, isFound: false },
		{ x_pos: 1550, y_pos: 380, size: 70, isFound: false }
	];
	clouds = [];
	for (var i = 0; i < 16; i++) {
		clouds.push(makeCloud(-600 + i * 140 + random(-50, 50), random(60, 210), random(120, 240)));
	}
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

	// only draw the collectables that have not been found
	for (var i = 0; i < collectables.length; i++) {
		if (collectables[i].isFound == false) {
			drawCollectable(collectables[i]);
		}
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

	// jumping and gravity: the speed changes a little every frame,
	// so the character eases into the top of the jump and speeds up coming down
	if (!isPlummeting) {
		gameChar_y += velocityY;

		if (gameChar_y < floorPos_y) {
			velocityY += GRAVITY;
			isFalling = true;
		}
		else {
			gameChar_y = floorPos_y;
			velocityY = 0;
			isFalling = false;
		}
	}

	// pick up collectables (gameChar_y - 50 is the middle of the character)
	for (var i = 0; i < collectables.length; i++) {
		if (dist(gameChar_x, gameChar_y - 50, collectables[i].x_pos, collectables[i].y_pos) < 40) {
			collectables[i].isFound = true;
		}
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
		velocityY = -JUMP_SPEED;
		isFalling = true;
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
// CANYON AND CLOUDS
// ===============================================================

// gap in the ground: x_pos is the left edge, width is how wide it is
function drawCanyon() {
	noStroke();
	fill('#07071a');                                                // the empty gap
	rect(canyon.x_pos, floorPos_y, canyon.width, height - floorPos_y);

	// vertical ground edges highlighting the canyon
	fill(KERB);
	rect(canyon.x_pos - 5, floorPos_y, 5, height - floorPos_y);
	rect(canyon.x_pos + canyon.width, floorPos_y, 5, height - floorPos_y);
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

		// drift right, and wrap around the camera so the sky never runs out
		c.x_pos += c.speed;
		if (c.x_pos > cameraPosX + width + 600) {
			c.x_pos -= width + 1200;
		}
		else if (c.x_pos < cameraPosX - 600) {
			c.x_pos += width + 1200;
		}
	}
}

// ===============================================================
// TREE (street lamp)
// ===============================================================

// x = centre of the lamp's base, which stands on the floor
function drawTree(x) {
	push();
	translate(x, floorPos_y);
	scale(treeScale * 0.68);
	translate(-172, -507);      // move the bottom of the base to the origin

	// light beam: three see-through layers, leaning left so no light passes the pole
	noStroke();
	fill(255, 220, 90, 22);
	quad(8, 52, 108, 84, 133, 507, -173, 507);
	quad(23, 57, 93, 79, 85, 507, -132, 507);
	quad(38, 62, 78, 74, 36, 507, -90, 507);

	// dark outline first
	drawLampShape('#14162b', 8);

	// yellow light strip under the lamp head
	noStroke();
	push();
	translate(62, 51);
	rotate(0.3);
	fill('#ffd21f');
	rect(-58, 5, 110, 12, 5);
	pop();

	// slate blue body on top
	drawLampShape('#30384d', 0);

	// warm highlights
	noStroke();
	fill('#6b604c');
	rect(154, 316, 5, 166);
	rect(164, 162, 4, 146);
	rect(151, 150, 41, 3);
	rect(157, 311, 30, 2);
	quad(151, 486, 156, 486, 147, 504, 141, 504);
	push();
	translate(63, 51);
	rotate(0.3);
	rect(-54, -9, 90, 3, 2);
	pop();

	// shadow side
	fill('#212838');
	rect(180, 316, 12, 166);
	rect(176, 162, 5, 146);

	// shine along the curved neck
	noFill();
	stroke('#474c4f');
	strokeWeight(3);
	bezier(167, 147, 167, 111, 153, 87, 120, 75);

	pop();
}

// the solid parts of the lamp; extra makes them thicker for the outline
function drawLampShape(colour, extra) {
	fill(colour);
	stroke(colour);
	strokeWeight(extra);
	strokeJoin(ROUND);
	if (extra == 0) {
		noStroke();
	}

	quad(149, 483, 195, 483, 208, 507, 136, 507);   // foot
	rect(150, 314, 44, 170, 2);                     // lower column
	rect(155, 309, 34, 10, 2);                      // lower collar
	rect(162, 160, 20, 150);                        // thin pole
	rect(149, 147, 45, 13, 2);                      // upper collar

	// curved neck
	noFill();
	stroke(colour);
	strokeWeight(17 + extra);
	strokeCap(SQUARE);
	bezier(172, 148, 172, 108, 156, 82, 120, 70);

	// lamp head
	fill(colour);
	strokeWeight(extra);
	if (extra == 0) {
		noStroke();
	}
	push();
	translate(63, 51);
	rotate(0.3);
	rect(-62, -12, 124, 23, 11);
	pop();
}

// ===============================================================
// COLLECTABLE (bat emblem)
// ===============================================================

// gold coin collectable: x_pos / y_pos = centre, size = its width
function drawCollectable(item) {
	var bob = sin(frameCount * 0.06 + item.x_pos * 0.01) * 6;
	push();
	translate(item.x_pos, item.y_pos + bob);
	scale(item.size / 590);      // the coin is drawn 590 units wide
	translate(-340, -264);       // move the coin's centre to the origin

	// outer rim with a dark outline
	fill('#f5b52a'); stroke('#0c0b0d'); strokeWeight(10);
	ellipse(340, 264, 580, 428);
	noStroke();

	// light along the top of the rim
	fill('#fce58a');
	beginShape();
	vertex(55, 264);
	bezierVertex(55, 150, 182, 55, 340, 55);
	bezierVertex(420, 55, 492, 79, 545, 119);
	bezierVertex(490, 92, 420, 78, 340, 80);
	bezierVertex(195, 80, 80, 160, 68, 270);
	endShape(CLOSE);

	// shade along the bottom of the rim
	fill('#e89a22');
	beginShape();
	vertex(625, 264);
	bezierVertex(625, 378, 498, 473, 340, 473);
	bezierVertex(250, 473, 170, 442, 118, 393);
	bezierVertex(175, 430, 250, 448, 340, 448);
	bezierVertex(485, 448, 603, 368, 612, 258);
	endShape(CLOSE);

	// inner ring and centre
	fill('#e99a20'); stroke('#a9561a'); strokeWeight(6);
	ellipse(340, 264, 490, 348);
	fill('#f8cc30'); stroke('#b8661c'); strokeWeight(4);
	ellipse(340, 264, 446, 306);

	// bat emblem in the centre
	drawBatEmblem(340, 264, 400, '#f8cc30');

	// four studs, centred on the rim
	var studs = [[340, 70], [340, 458], [72.5, 264], [607.5, 264]];
	for (var i = 0; i < studs.length; i++) {
		fill('#f8c22c'); stroke('#a9561a'); strokeWeight(4);
		circle(studs[i][0], studs[i][1], 24);
		noStroke(); fill('#fdf0a0');
		circle(studs[i][0] - 3, studs[i][1] - 3, 8);
	}

	pop();
}

// draws the bat emblem centred at (x, y) with width w, using bgColour for its cutouts
function drawBatEmblem(x, y, w, bgColour) {
	var mirror = function (shape) {
		shape();
		push();
		translate(858, 0);
		scale(-1, 1);
		shape();
		pop();
	};

	push();
	translate(x, y);
	scale(w / 687);            // the emblem is drawn 687 units wide
	translate(-429, -300);     // move the emblem's centre to the origin
	noStroke();

	fill(BLACK);
	ellipse(430, 301, 687, 378);

	// notch between the ears, then the bat's head with its two pointed ears
	fill(bgColour);
	rect(379, 96, 100, 38);
	mirror(function () {
		fill(BLACK);
		beginShape();
		vertex(383, 98);                              // ear tip
		bezierVertex(386, 118, 396, 130, 408, 134);   // scooped inner edge of the ear
		vertex(431, 134);                             // flat middle (overlaps its mirror by 2 units)
		vertex(431, 170);
		vertex(360, 170);                             // outer part is trimmed by the lobe
		vertex(360, 134);
		endShape(CLOSE);
	});

	// rounded cutout lobe at the top (also trims the outer edge of each ear)
	mirror(function () {
		fill(bgColour);
		beginShape();
		vertex(383, 98);
		bezierVertex(380, 150, 372, 200, 350, 225);
		bezierVertex(330, 245, 285, 240, 268, 210);
		bezierVertex(255, 180, 275, 140, 300, 115);
		vertex(300, 98);
		endShape(CLOSE);
	});

	// scalloped cutout wing at the bottom
	mirror(function () {
		fill(bgColour);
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
	});

	pop();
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

// Skyline measured from the picture (2048 x 1152), which is twice the canvas size,
// so each layer uses scale(0.5) and the numbers match the picture's pixels.

// lighter towers at the back
function drawBackTowers() {
	push();
	scale(0.5);
	fill(BACK);
	rect(0, 880, 2048, 150);                                  // base behind the gaps

	quad(0, 545, 117, 567, 117, 1030, 0, 1030);               // far left
	rect(500, 435, 166, 595);                                 // left tower
	quad(478, 466, 500, 435, 500, 1030, 478, 1030);
	rect(700, 174, 190, 856);                                 // tallest tower
	quad(890, 174, 937, 210, 937, 1030, 890, 1030);
	rect(1235, 527, 175, 34);                                 // ledge tower
	rect(1211, 560, 164, 470);
	quad(1211, 560, 1235, 527, 1235, 560, 1211, 561);
	rect(1521, 311, 179, 719);                                // right tower
	quad(1955, 518, 2048, 532, 2048, 1030, 1955, 1030);       // far right
	pop();
}

// middle blocks and the two domes
function drawMidLayer() {
	push();
	scale(0.5);
	fill(MID);
	rect(63, 737, 143, 293);
	rect(81, 724, 107, 14);
	rect(248, 658, 147, 372);                                 // left dome building
	arc(322, 660, 119, 264, PI, TWO_PI);
	rect(319, 480, 6, 50);
	rect(465, 670, 180, 360);
	rect(708, 452, 189, 578);
	rect(772, 749, 228, 281);
	rect(987, 392, 153, 638);
	rect(975, 725, 175, 305);
	rect(1327, 736, 108, 294);                                // right dome building
	arc(1381, 738, 98, 214, PI, TWO_PI);
	rect(1377, 591, 6, 45);
	rect(1514, 561, 193, 469);
	rect(1768, 776, 158, 254);
	rect(1804, 752, 35, 25);
	rect(1926, 683, 122, 347);
	pop();
}

// dark buildings at the front, then the lit windows
function drawFrontBuildings() {
	push();
	scale(0.5);
	fill(FRONT);
	rect(0, 841, 59, 189);
	rect(59, 886, 147, 144);
	rect(124, 870, 53, 17);
	rect(206, 940, 64, 90);
	rect(269, 838, 45, 192);
	rect(310, 824, 268, 206);
	rect(519, 790, 29, 35);
	rect(676, 869, 55, 161);
	rect(731, 858, 180, 172);
	rect(1112, 844, 273, 186);
	rect(1247, 821, 102, 24);
	rect(1459, 879, 287, 151);
	rect(1746, 978, 80, 52);
	rect(1905, 851, 143, 179);

	drawWindows();
	pop();
}

// each pair is the top left corner of one window
// each pair is the top left corner of one window
function drawWindows() {
	var windows = [
		[31, 910], [68, 910], [70, 645], [121, 955], [157, 955], [158, 794],
		[269, 679], [332, 752], [360, 752], [488, 708], [494, 862], [504, 488],
		[531, 862], [581, 589], [603, 708], [603, 844], [733, 490], [761, 217],
		[763, 490], [825, 618], [835, 344], [838, 817], [855, 618], [872, 266],
		[921, 776], [957, 776], [1017, 435], [1046, 488], [1091, 580], [1091, 634],
		[1142, 880], [1179, 880], [1242, 588], [1291, 640], [1333, 997], [1403, 784],
		[1493, 915], [1529, 915], [1540, 598], [1540, 642], [1551, 348], [1575, 598],
		[1575, 642], [1595, 458], [1632, 789], [1640, 388], [1666, 789], [1794, 805],
		[1938, 883], [1951, 719], [1973, 883], [1990, 770], [1991, 611]
	];

	for (var i = 0; i < windows.length; i++) {
		// how many frames this window waits before it can change (3 to 8 seconds)
		var wait = 600 + (i * 173) % 900;
		var step = floor(frameCount / wait) + i;

		// on for two steps, then off for one
		if (step % 3 != 0) {
			fill('#ffc857');           // light on
		} else {
			fill(255, 200, 87, 35);    // light off, faint glass
		}
		rect(windows[i][0], windows[i][1], 13, 21);
	}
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

	// bat emblem (same bat shape as the collectable)
	drawBatEmblem(370, 815, 210, GRAY);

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