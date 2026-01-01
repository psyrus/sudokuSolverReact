import { useEffect, useState } from "react";
import { GridCell } from "./cell";
import './styles.css';

export interface GridItem {
    value: number;
    possibleValues: number[];
}

var gridDimensions = 9;
var innerBoxDimensions = 3;
var initialValuesMatrix = [
    [0, 0, 1, 9, 0, 8, 5, 0, 0],
    [0, 8, 0, 0, 6, 0, 0, 9, 0],
    [5, 0, 9, 0, 1, 0, 6, 0, 4],
    [4, 0, 0, 0, 0, 0, 0, 0, 9],
    [0, 9, 3, 0, 0, 0, 4, 7, 0],
    [1, 0, 0, 0, 0, 0, 0, 0, 3],
    [3, 0, 6, 0, 7, 0, 9, 0, 8],
    [0, 2, 0, 0, 3, 0, 0, 1, 0],
    [0, 0, 7, 2, 0, 6, 3, 0, 0]
];
var thisGrid: GridItem[][] = Array(gridDimensions).fill(null).map((r, rIndex) => Array(gridDimensions).fill(null).map((c, colIndex) => {
    return {
        value: initialValuesMatrix[rIndex][colIndex],
        possibleValues: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
    }
}));

var nthBoldLine = 3;
var finalIndex = 8;

export function Grid() {
    const [displayGrid, setDisplayGrid] = useState<GridItem[][]>(thisGrid);
    const [clickedCount, updateClickedCount] = useState<number>(0);

    function getCellClassName(rowIndex: number, cellIndex: number): string {
        var className = "cell";
        if (rowIndex % nthBoldLine === 0) {
            className += " edge-horizontal";
        }
        if (cellIndex % nthBoldLine === 0) {
            className += " edge-vertical";
        }
        if (rowIndex === finalIndex) {
            className += " bottom-edge";
        }
        if (cellIndex === finalIndex) {
            className += " right-edge";
        }
        return className;
    }

    function getRowValues(inputGrid: GridItem[][], rowIndex: number): number[] {
        return inputGrid[rowIndex].map(cell => cell.value);
    }

    function getColumnValues(inputGrid: GridItem[][], columnIndex: number): number[] {
        return inputGrid.map(row => row[columnIndex].value);
    }

    function getBoxValues(inputGrid: GridItem[][], rowIndex: number, columnIndex: number): number[] {
        var valuesPresent = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];

        // Figure out where the top left of the 3x3 box is by normalizing the current cell with divide by 3 (floor)
        var boxTopLeftRow = innerBoxDimensions * Math.floor((rowIndex) / innerBoxDimensions);
        var boxTopLeftCol = innerBoxDimensions * Math.floor((columnIndex) / innerBoxDimensions);

        // Loop top left to bottom right in the box to get all the values
        for (let rowLoopIndex = 0; rowLoopIndex < innerBoxDimensions; rowLoopIndex++) {
            for (let colLoopIndex = 0; colLoopIndex < innerBoxDimensions; colLoopIndex++) {
                const cellRef = inputGrid[boxTopLeftRow + rowLoopIndex][boxTopLeftCol + colLoopIndex];
                valuesPresent[cellRef.value] = 1;
            }
        }

        return valuesPresent;
    }

    function getCellPossibleValues(inputGrid: GridItem[][], rowIndex: number, columnIndex: number): number[] {
        var possibleValues = [1, 1, 1, 1, 1, 1, 1, 1, 1, 1]; // Index 0 is unused

        // Eliminate based on row values
        var rowValues = getRowValues(inputGrid, rowIndex);
        rowValues.forEach(value => {
            possibleValues[value] = 0;
        });

        // Eliminate based on column values
        var columnValues = getColumnValues(inputGrid, columnIndex);
        columnValues.forEach(value => {
            possibleValues[value] = 0;
        });

        // Eliminate based on box values
        var boxValues = getBoxValues(inputGrid, rowIndex, columnIndex);
        boxValues.forEach((value, index) => {
            if (value === 1) {
                possibleValues[index] = 0;
            }
        });

        return possibleValues;
    }

    function updateAllPossibleValues(inputGrid: GridItem[][]): GridItem[][] {
        console.log("Updating all possible values...");
        for (let rowIndex = 0; rowIndex < gridDimensions; rowIndex++) {
            for (let colIndex = 0; colIndex < gridDimensions; colIndex++) {
                // Exclude items that are already filled in
                if (displayGrid[rowIndex][colIndex].value !== 0) {
                    continue;
                }

                inputGrid[rowIndex][colIndex].possibleValues = getCellPossibleValues(inputGrid, rowIndex, colIndex);
            }
        }

        // Log to console for debugging
        console.log("Updated Grid with Possible Values:");
        console.log(inputGrid[0][4]);
        // for (let rowIndex = 0; rowIndex < gridDimensions; rowIndex++) {
        //     var rowString = "";
        //     for (let colIndex = 0; colIndex < gridDimensions; colIndex++) {
        //         rowString += `[${inputGrid[rowIndex][colIndex].possibleValues.slice(1).join(",")}] `;
        //     }
        //     console.log(rowString);
        // }   
        return inputGrid;
    }

    function updateCellValue(rowIndex: number, columnIndex: number, newValue: number): void {
        var tmpDisplayGrid = [...displayGrid];
        tmpDisplayGrid[rowIndex][columnIndex].value = newValue;
        tmpDisplayGrid = updateAllPossibleValues(tmpDisplayGrid);
        console.log(tmpDisplayGrid[0][4]);
        setDisplayGrid(tmpDisplayGrid);
    }

    updateAllPossibleValues(displayGrid);

    useEffect(() => {
        console.log("Display Grid updated:");
    }, [displayGrid]);

    return <div>
        Sudoku Grid Component
        {displayGrid.map((row, rowIndex) => (
            <div key={rowIndex} style={{ display: 'flex' }}>
                {row.map((cell, cellIndex) => (
                    <div key={cellIndex} className={getCellClassName(rowIndex, cellIndex)}>
                        <GridCell
                            coordinateTuple={[rowIndex, cellIndex]}
                            value={cell.value}
                            possibleValues={cell.possibleValues}
                            changeCallback={updateCellValue}
                        />
                    </div>
                ))}
            </div>
        ))}

        <button type="button" onClick={() => {
            updateClickedCount(clickedCount + 1);
            var updatedGrid = updateAllPossibleValues(displayGrid);
            setDisplayGrid([...updatedGrid]);
        }}>Update Possible Values ({clickedCount})</button>
    </div>;
}