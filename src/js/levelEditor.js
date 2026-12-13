let Map = null;
let tiles = null;
let superMap = {
	pieces: {}
};
let stottic = 0;
let stotticCX = 0;
let stotticCY = 0;
let TILE_LENGTH = 48;
let TILE_SIZE = 32;
let CHUNKED_MAP = false;
const mapProps = ["ground", "floor"]

const UI = {
	DOM: document.querySelector(".mapInfo-menu"),
	formInput: {
		mapName: document.querySelector(".input__mapName"),
		width: document.querySelectorAll(".input__mapSize")[0],
		height: document.querySelectorAll(".input__mapSize")[1],
		load: document.querySelector(".input__file_loadMap"),
		loadZipInput: document.querySelector(".input__file_loadZip"),
		tileSize: document.querySelector(".input__tileSize"),
		loadTilesetImage: document.querySelector(".input__image_tilemap"),
		apply: document.querySelector("#btn-aplicar"),
		chunkedToggle: document.querySelectorAll(".map-type-toggle-option"),
		validForm(){
			if(this.height.value == ""){
				return false;
			}
			if(this.width.value == ""){
				return false;
			}
			if(!tiles){
				return false;
			}
			return true;
		},
		createMap(){
			const that = UI.formInput;
			if(!that.validForm()){
				alert("preencha todos os campos");
				return;
			}
			if(CHUNKED_MAP && Map){
				that.createDefinedChunkedMap();
				return;
			}
			if(Map){
				that.createDefinedMap();
				return;
			}
			if(CHUNKED_MAP){
				superMap.pieces["0_0"] = {
					width: Number(that.width.value),
					height: Number(that.height.value),
					grids: {},
				}
				Map = superMap.pieces["0_0"];
				Editor.chunkControls.init();
			}
			Map = {
				name: that.mapName.value,
				width: Number(that.width.value),
				height: Number(that.height.value),
				grids: {},
			}
			Editor.init();
			for(let i of mapProps){
				Map.grids[i] = createMatrix(Map.width, Map.height, 0);
				Editor.addLayerAs(i);
			}
			Map.grids.objects = [];
			Editor.update();
			UI.DOM.classList.add("hidden");
		},
		createDefinedMap(){
			Editor.init();
			for(let i of mapProps){
				if(!Map.grids[i] || Map.grids[i].length == 0)
					Map.grids[i] = createMatrix(Map.width, Map.height, 0);
				Editor.addLayerAs(i);
			}
			for(let i of Map.grids.objects){
				if(i){
					Editor.addDefinedObjectLayer();
				}
			}
			Editor.update();
			UI.DOM.classList.add("hidden");
		},
		createDefinedChunkedMap(){
			Editor.init();
			Editor.chunkControls.init();
			Map = superMap.pieces["0_0"];
			for(let c in superMap.pieces){
				for(let i of mapProps){
					if(!superMap.pieces[c].grids[i] || superMap.pieces[c].grids[i].length == 0){
						superMap.pieces[c].grids[i] = createMatrix(Map.width, Map.height, 0);
					}
				}
			}
			for(let i of mapProps){
				Editor.addLayerAs(i);
			}
			for(let i of Map.grids.objects){
				if(i){
					Editor.addDefinedObjectLayer();
				}
			}
			Editor.update();
			UI.DOM.classList.add("hidden");
		},
		init(){
			this.loadTilesetImage.addEventListener("change", this.loadImage);
			this.load.addEventListener("change", this.loadMap);
			this.loadZipInput.addEventListener("change", this.loadZip);
			this.apply.addEventListener("click", this.createMap);
			this.chunkedToggle[0].addEventListener("click", this.changeMapTypeToNormal);
			this.chunkedToggle[1].addEventListener("click", this.changeMapTypeToChunked);
		},
		changeMapTypeToNormal(e){
			CHUNKED_MAP = false;
			const that = UI.formInput;
			that.chunkedToggle[0].classList.add("selected");
			that.chunkedToggle[1].classList.remove("selected");
			that.load.classList.remove("hidden");
			that.loadZipInput.classList.add("hidden");
		},
		changeMapTypeToChunked(e){
			CHUNKED_MAP = true;
			const that = UI.formInput;
			that.chunkedToggle[0].classList.remove("selected");
			that.chunkedToggle[1].classList.add("selected");
			that.load.classList.add("hidden");
			that.loadZipInput.classList.remove("hidden");
		},
		loadMap(e){
			const arq = e.target.files[0];
			const leitor = new FileReader();
			const that = UI.formInput;
			leitor.onload = that.parseMap;
			leitor.readAsText(arq);
		},
		parseMap(e){
			const that = UI.formInput;
			Map = JSON.parse(e.target.result);
			that.width.value = Map.width;
			that.height.value = Map.height;
			that.mapName.value = Map.name;
		},
		fillForm(width, height, name){
			this.width.value = width;
			this.height.value = height;
			this.mapName.value = name;
		},
		loadZip(e){
			const arq = e.target.files[0];
			const reader = new FileReader();
	  	reader.onload = async (e) => {
				try{
					const zip = await JSZip.loadAsync(e.target.result);
					// Procura o primeiro arquivo .json no zip
					let jsonFile = null;
					const filenames = Object.keys(zip.files);
					for(const filename of filenames){
						if(filename.endsWith('.json')) {
							jsonFile = zip.files[filename];
							const content = await jsonFile.async('string');
							superMap.pieces[filename.slice(0,-5)] = JSON.parse(content);
						}
					}
					UI.formInput.fillForm(
						superMap.pieces["0_0"].width,
						superMap.pieces["0_0"].height,
						"map's 0_0"
					);
					Map = superMap.pieces["0_0"];
					if (!jsonFile){
						alert("no valid files present");
						return;
					}
				} catch (err) {
					alert('Erro ao ler ZIP: ' + err.message);
					console.log(err);
				}
			};
			reader.readAsArrayBuffer(arq);
		},
		loadImage(e){
			const file = e.target.files[0];
			const leitor = new FileReader();
			leitor.onload = function(e){
				tiles = new Image();
				tiles.src = e.target.result;
			}
			leitor.readAsDataURL(file);
		}
	},
	init(){
		this.formInput.init();
	}
	
};

const Editor = {
	DOM: document.querySelector("main"),
	toolbar: {
		tiles: document.querySelector("#btn-tiles"),
		save: document.querySelector("#btn-salvar"),
		layer: document.querySelector("#btn-layers"),
		info: document.querySelector("#btn-informacoes"),
		init(){
			this.save.addEventListener("click", ()=>{
				Editor.download();
			})
			this.layer.addEventListener("click", ()=>{
				Editor.layerFront.DOM.classList.remove("hidden");
				Editor.layerFront.exit.classList.remove("hidden");
			})
			this.tiles.addEventListener("click", ()=>{
				const preset = document. querySelector(".preset-limiter");
				preset.classList.toggle("hidden");
			})
		}
	},
	layerFront: {
		DOM: document.querySelector(".camadas"),
		add: document.querySelector("#btn-add-camadas"),
		del: document.querySelector('#btn-rm-camadas'),
		exit: document.querySelector('.exitLayerMode'),
		init(){
			const that = Editor;
			this.add.addEventListener("click", ()=>{
				that.addLayerAs("objects")
			});
			this.del.addEventListener("click", ()=>{
				that.deleteLayer(You.selectedLayer);
			})
			this.exit.addEventListener("click", ()=>{
				that.layerFront.exitLayerList();
			});
		},
		exitLayerList(){
			this.DOM.classList.add('hidden');
			this.exit.classList.add('hidden');
		}
	},
	layers: {},
	canvasOverlay: document.querySelector(".multi-canvas"),
	tilePreset: document.querySelector(".tilemapAssets"),
	tilePresetZoom: 1,
	tilePresetZoomLevel: document.querySelector("#tilemap-zoom-level"),
	updateTilePresetZoom(zoom){
		this.tilePresetZoom = Math.min(4, Math.max(0.5, zoom));
		this.tilePreset.style.width = `${this.tilePresetZoom * 100}%`;
		this.tilePresetZoomLevel.textContent = `${Math.round(this.tilePresetZoom * 100)}%`;
	},
	reliefPreset: {
		DOM: document.querySelector(".relevoInput"),
		plus: document.querySelector("#btn-plus"),
		minus: document.querySelector("#btn-minus"),
		input: document.querySelector(".input__RelevoSize"),
		value: 0,
		addValue(){
			const that = Editor.reliefPreset;
			that.updateValue(Number(that.input.value)+1);
		},
		subtractValue(){
			const that = Editor.reliefPreset;
			that.updateValue(Number(that.input.value)-1);
		},
		updateValue(newVal){
			this.input.value = newVal;
		},
		init(){
			this.plus.addEventListener(
				"click", this.addValue
			);
			this.minus.addEventListener(
				"click", this.subtractValue
			);
			this.input.addEventListener(
				"change", this.updateValue
			);
		}
	},
	addLayer(){
		this.layers[stottic] = new Layer("floor");
	},
	addLayerAs(type){
		this.layers[stottic] = new Layer(type);
		if(type == "objects" && CHUNKED_MAP){
			for(let c of superMap.pieces)
				superMap.pieces[c].grids.objects.push(
					createMatrix(Map.width, Map.height, -1)
				);
			return;
		}
		if(type == "objects"){
			Map.grids.objects.push(createMatrix(Map.width, Map.height, -1));
		}
	},
	addDefinedObjectLayer(){
		this.layers[stottic] = new Layer("objects");
	},
	deleteLayer(id){
		if(this.layers[id].tipo == "ground" || this.layers[id].tipo == "floor"){
			Map.grids[this.layers[id].tipo] = createMatrix(Map.width, Map.height, -1);
			this.update();
			return;
		}
		this.layers[id].front.remove();
		You.deletedLayers++;
		delete this.layers[id];
	},
	unselectLayer(){
		for(let l in this.layers){
			this.layers[l].unselectLayer();
		}
	},
	choosePiece(e){
		const that = Editor;
		let context = that.tilePreset.ctx;
		try{
			let cCoords = getCanvasInputCoords(that.tilePreset, e);
			let gridCanvasCoords = {
				x: GridToWorld(WorldToGrid(cCoords.x, TILE_SIZE), TILE_SIZE),
				y: GridToWorld(WorldToGrid(cCoords.y, TILE_SIZE), TILE_SIZE)
			}
			context.clearRect(0, 0, tiles.width, tiles.height);
		context.drawImage(tiles, 0, 0, tiles.width, tiles.height);
		
			context.beginPath();
			context.lineWidth = 3;
			context.strokeStyle = "#f9bc60";
			context.rect(gridCanvasCoords.x , gridCanvasCoords.y, TILE_SIZE, TILE_SIZE);
			context.stroke();
		
			You.selectedPieceId = WorldToGrid(cCoords.x, TILE_SIZE) + WorldToGrid(cCoords.y, TILE_SIZE) * WorldToGrid(tiles.width, TILE_SIZE);
			
			const preset = document.querySelector(".preset-limiter");
			preset.classList.add("hidden");
		}
		catch (err){
			console.log(err);
		}
	},
	putPiece(e){
		const that = Editor;
		let context = that.canvas.ctx;
		try{
			let cCoords = getCanvasInputCoords(that.canvas, e)
			let gridCanvasCoords = {
				x: GridToWorld(WorldToGrid(cCoords.x, TILE_SIZE), TILE_SIZE),
				y: GridToWorld(WorldToGrid(cCoords.y, TILE_SIZE), TILE_SIZE)
			}
			if(that.layers[You.selectedLayer].tipo == "ground"){
				You.selectedPieceId = that.reliefPreset.input.value;
				
			}
			if(that.layers[You.selectedLayer].tipo == "floor"){
				Map.grids.floor[WorldToGrid(cCoords.y, TILE_SIZE)][WorldToGrid(cCoords.x, TILE_SIZE)] = You.selectedPieceId;
			} else if(that.layers[You.selectedLayer].tipo == "ground"){
				Map.grids.ground[WorldToGrid(cCoords.y, TILE_SIZE)][WorldToGrid(cCoords.x, TILE_SIZE)] = You.selectedPieceId;
			} else if(that.layers[You.selectedLayer].tipo == "objects"){
				Map.grids.objects[You.selectedLayer - 2][WorldToGrid(cCoords.y, TILE_SIZE)][WorldToGrid(cCoords.x, TILE_SIZE)] = You.selectedPieceId;
			}
			that.update();
		} catch (error) {
			//alert("grid não declarada");
			that.update();
			console.log(error);
		}
	},
	putPieceTouchMove(e){
		const that = Editor;
		e.preventDefault();
		that.putPiece(e.touches[0]);
	},
	update(){
		this.canvas.ctx.clearRect(
			0, 0, this.canvas.width, this.canvas.height
		);
		const objectLayers = [];
		const normalLayers = [];
		for(let l in this.layers){
			if(this.layers[l].tipo == "objects"){
				objectLayers.push(this.layers[l]);
			} else{
				normalLayers.push(this.layers[l]);
			}
		}
		for(let i = 0; i < normalLayers.length; i++){
			if(!normalLayers[i].isHidden)
				DRAW__Grid(normalLayers[i].tipo, this.canvas.ctx, Map.grids[normalLayers[i].tipo], TILE_SIZE, tiles)
		}
		for(let i = 0; i < objectLayers.length; i++){
			if(!objectLayers[i].isHidden)
				DRAW__Grid(objectLayers[i].tipo, this.canvas.ctx, Map.grids[objectLayers[i].tipo][i], TILE_SIZE, tiles);
		}
	},
	init(){
		TILE_SIZE = Number(UI.formInput.tileSize.value);
		const c = document.createElement("canvas");
		c.addEventListener("click", this.putPiece);
		c.addEventListener("touchmove", this.putPieceTouchMove);
		//c.addEventListener("touchend", this.putPieceTouchMove);
		c.classList.add("screen");
		c.classList.add("absolute");
		c.classList.add("top");
		c.classList.add("left");
		c.ctx = c.getContext("2d");
		c.width = Map.width *TILE_SIZE;
		c.height = Map.height *TILE_SIZE;
		this.canvas = c;
		this.canvasOverlay.appendChild(this.canvas);
		this.tilePreset.addEventListener("click", this.choosePiece)
		this.DOM.classList.remove("hidden");
		this.tilePreset.ctx = Editor.tilePreset.getContext("2d");
		this.tilePreset.width = tiles.width;
		this.tilePreset.height = tiles.height;
		this.tilePreset.ctx.drawImage(tiles, 0, 0, tiles.width, tiles.height);
		this.updateTilePresetZoom(this.tilePresetZoom);
		if(!this.tilePreset.dataset.zoomControlsInitialized){
			document.querySelector("#tilemap-zoom-out").addEventListener("click", ()=>{
				this.updateTilePresetZoom(this.tilePresetZoom - 0.25);
			});
			document.querySelector("#tilemap-zoom-in").addEventListener("click", ()=>{
				this.updateTilePresetZoom(this.tilePresetZoom + 0.25);
			});
			this.tilePreset.addEventListener("wheel", (e)=>{
				const zoom = this.tilePresetZoom + (e.deltaY < 0 ? 0.25 : -0.25);
				if(zoom >= 0.5 && zoom <= 4){
					e.preventDefault();
					this.updateTilePresetZoom(zoom);
				}
			}, {passive: false});
			this.tilePreset.dataset.zoomControlsInitialized = "true";
		}
		this.reliefPreset.init();
		this.toolbar.init();
		this.layerFront.init();
	},
	async downloadZip(){
		const blobs = [];
		const zip = new JSZip();
		for(let chunk in superMap.pieces){
			zip.file(`${chunk}.json`, new Blob([JSON.stringify(superMap.pieces[chunk], null, 2)], {type: "application/JSON"}));
		}
		const zipBlob = await zip.generateAsync({
			type: 'blob',
			compression: 'DEFLATE',
			compressionOptions: {
				level: 9
			}
		});
		const blob = zipBlob;
		saveAs(blob, "mapa.zip");
	},
	download(){
		if(CHUNKED_MAP){
			Editor.downloadZip();
			return;
		}
		calculateRelevo(Map);
		const blob = new Blob([JSON.stringify(Map, null, 2)], {type: "application/JSON"});
		saveAs(blob, Map.name+".json");
	},
	chunkControls: {
		addX: document.querySelector(".add-x"),
		addY: document.querySelector(".add-y"),
		goUp: document.querySelector(".move-up"),
		goDown: document.querySelector(".move-down"),
		goLeft: document.querySelector(".move-left"),
		goRight: document.querySelector(".move-right"),
		init(){
			this.addX.addEventListener("click", ()=>{
				stotticCX++;
				let currChunk = superMap.pieces[`${stotticCX}_${stotticCY}`];
				currChunk = {
					width: Map.width, height: Map.height,
					grids: {},
				};
				for(let i of mapProps){
					currChunk.grids[i] = createMatrix(Map.width, Map.height, 0);
					Editor.addLayerAs(i);
				}
				currChunk.grids.objects = [];
			});
			this.addY.addEventListener("click", ()=>{
				stotticCY++;
				superMap.pieces[`${stotticCX}_${stotticCY}`] = {
					width: Map.width,
					height: Map.height,
					grids: {},
				}
			});
			this.goUp.addEventListener("click", ()=>{
				const cx = You.currentChunk.cx;
				const cy = You.currentChunk.cy;
				console.log(You.currentChunk)
				if(superMap.pieces[`${cx}_${cy-1}`]){
					You.currentChunk.cy--;
					Map = superMap.pieces[`${cx}_${cy-1}`];
				}
				Editor.update()
			});
			this.goDown.addEventListener("click", ()=>{
				const cx = You.currentChunk.cx;
				const cy = You.currentChunk.cy;
				console.log(You.currentChunk)
				if(superMap.pieces[`${cx}_${cy+1}`]){
					You.currentChunk.cy++;
					Map = superMap.pieces[`${cx}_${cy+1}`];
				}
				Editor.update()
			});
			this.goLeft.addEventListener("click", ()=>{
				const cx = You.currentChunk.cx;
				const cy = You.currentChunk.cy;
				if(superMap.pieces[`${cx-1}_${cy}`]){
					You.currentChunk.cx--;
					Map = superMap.pieces[`${cx-1}_${cy}`];
				}
				Editor.update();
			});
			this.goRight.addEventListener("click", ()=>{
				const cx = You.currentChunk.cx;
				const cy = You.currentChunk.cy;
				if(superMap.pieces[`${cx+1}_${cy}`]){
					You.currentChunk.cx++;
					Map = superMap.pieces[`${cx+1}_${cy}`];
				}
				Editor.update();
			});
			
		}
	}
}

const You = {
	selectedLayer: 0,
	deletedLayers: 0,
	selectedPieceId: 0,
	currentChunk: {
		cx: 0,
		cy: 0
	}
}

class Layer {
	constructor(tipo){
		this.id = stottic++;
		this.tipo = tipo;
		this.front = document.createElement("div");
		this.front.classList.add("layer");
		this.front.style.color = "var(--button-bg)"
		this.frontComp = {
			view: document.createElement("div"),
			name: document.createElement("h2"),
			type: document.createElement("p")
		}
		this.frontComp.name.classList.add(
			"input__selectType"
		);
		this.frontComp.name.innerHTML = this.tipo;
		this.frontComp.view.innerHTML = "<i class = 'fa-solid fa-eye'></i>";
		this.events();
		//this.frontComp.type.innerHTML = this.tipo;
		for(let comp in this.frontComp){
			this.front.appendChild(this.frontComp[comp]);
		}
		Editor.layerFront.DOM.appendChild(this.front);
		this.isHidden = false;
	}
	alterVision(){
		this.isHidden = !this.isHidden;
		Editor.update();
		if(this.isHidden){
			this.frontComp.view.innerHTML = "<i class = 'fa-solid fa-eye-slash'></i>"
		} else {
			this.frontComp.view.innerHTML = "<i class = 'fa-solid fa-eye'></i>"
		}
	}
	selectLayer(){
		You.selectedLayer = this.id;
		this.front.style.border = "1px solid var(--button-bg)";
		if(this.tipo == "ground")
			Editor.reliefPreset.DOM.classList.remove("hidden")
		else
			Editor.reliefPreset.DOM.classList.add("hidden")
	}
	unselectLayer(){
		this.front.style.border = "none";
	}
	events(){
		const obj = this;
		obj.frontComp.view.addEventListener("click", ()=>{
			obj.alterVision();
		});
		obj.front.addEventListener("click", ()=>{
			Editor.unselectLayer();
			obj.selectLayer();
		});
	}
}

UI.init();