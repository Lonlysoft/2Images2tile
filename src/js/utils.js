function createMatrix(width, height, arg = 0){
	let matrix = new Array(height);
	for(let i = 0; i < height; i++){
		matrix[i] = new Array(width);
		for(let j = 0; j < width; j++){
			matrix[i][j] = arg;
		}
	}
	return matrix;
}