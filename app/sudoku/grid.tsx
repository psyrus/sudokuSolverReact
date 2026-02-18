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
    const assignedValue = initialValuesMatrix[rIndex][colIndex];
    const assignedPossibleValues = Array(gridDimensions + 1).fill(0);
    if (assignedValue !== 0) {
        assignedPossibleValues[assignedValue] = 1;
    } else {
        assignedPossibleValues.fill(1);
    }
    return {
        value: assignedValue,
        possibleValues: assignedPossibleValues
    }
}));

var nthBoldLine = 3;
var finalIndex = 8;

export function Grid() {
    const [displayGrid, setDisplayGrid] = useState<GridItem[][]>(thisGrid);
    const [clickedCount, updateClickedCount] = useState<number>(0);
    const [trimBasedOnOtherPossibilities, updateTrimBasedOnOtherPossibilities] = useState<boolean>(true);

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

    function getBoxTopLeftCoordinates(rowIndex: number, columnIndex: number): number[] {
        // Figure out where the top left of the 3x3 box is by normalizing the current cell with divide by 3 (floor)
        var boxTopLeftRow = innerBoxDimensions * Math.floor((rowIndex) / innerBoxDimensions);
        var boxTopLeftCol = innerBoxDimensions * Math.floor((columnIndex) / innerBoxDimensions);

        return [boxTopLeftRow, boxTopLeftCol];
    }

    function getBoxValues(inputGrid: GridItem[][], rowIndex: number, columnIndex: number): number[] {
        var valuesPresent = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];

        const [boxTopLeftRow, boxTopLeftCol] = getBoxTopLeftCoordinates(rowIndex, columnIndex)

        // Loop top left to bottom right in the box to get all the values
        for (let rowLoopIndex = 0; rowLoopIndex < innerBoxDimensions; rowLoopIndex++) {
            for (let colLoopIndex = 0; colLoopIndex < innerBoxDimensions; colLoopIndex++) {
                const cellRef = inputGrid[boxTopLeftRow + rowLoopIndex][boxTopLeftCol + colLoopIndex];
                valuesPresent[cellRef.value] = 1;
            }
        }

        return valuesPresent;
    }

    function getRowPossibleValuesAggregated(inputGrid: GridItem[][], rowIndex: number, excludeColumnIndex: number): number[] {
        var aggregatedPossibleValues = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];

        for (let cellIndex = 0; cellIndex < inputGrid[rowIndex].length; cellIndex++) {
            if (cellIndex === excludeColumnIndex) {
                continue;
            }
            const currentCell = inputGrid[rowIndex][cellIndex];

            // Refining based only on the other possible values so we can ignore cell values
            if (currentCell.value !== 0) {
                continue;
            }

            for (let possibleValueIndex = 0; possibleValueIndex < aggregatedPossibleValues.length; possibleValueIndex++) {
                aggregatedPossibleValues[possibleValueIndex] = currentCell.possibleValues[possibleValueIndex] | aggregatedPossibleValues[possibleValueIndex];
            }
        }

        return aggregatedPossibleValues
    }

    function getColPossibleValuesAggregated(inputGrid: GridItem[][], colIndex: number, excludeRowIndex: number): number[] {
        var aggregatedPossibleValues = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];

        for (let rowIndex = 0; rowIndex < inputGrid.length; rowIndex++) {
            if (rowIndex === excludeRowIndex) {
                continue;
            }
            const currentCell = inputGrid[rowIndex][colIndex];

            // Refining based only on the other possible values so we can ignore cell values
            if (currentCell.value !== 0) {
                continue;
            }

            for (let possibleValueIndex = 0; possibleValueIndex < aggregatedPossibleValues.length; possibleValueIndex++) {
                aggregatedPossibleValues[possibleValueIndex] = currentCell.possibleValues[possibleValueIndex] | aggregatedPossibleValues[possibleValueIndex];
            }
        }

        return aggregatedPossibleValues
    }

    function getBoxPossibleValuesAggregated(inputGrid: GridItem[][], excludeRowIndex: number, excludeColumnIndex: number): number[] {
        var aggregatedPossibleValues = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];

        const [boxTopLeftRow, boxTopLeftCol] = getBoxTopLeftCoordinates(excludeRowIndex, excludeColumnIndex);

        // Loop top left to bottom right in the box to get all the values
        for (let rowLoopIndex = 0; rowLoopIndex < innerBoxDimensions; rowLoopIndex++) {
            for (let colLoopIndex = 0; colLoopIndex < innerBoxDimensions; colLoopIndex++) {

                if (rowLoopIndex === excludeRowIndex && colLoopIndex === excludeColumnIndex) {
                    continue;
                }

                const currentCell = inputGrid[rowLoopIndex][colLoopIndex];

                // Refining based only on the other possible values so we can ignore cell values
                if (currentCell.value !== 0) {
                    continue;
                }

                for (let possibleValueIndex = 0; possibleValueIndex < aggregatedPossibleValues.length; possibleValueIndex++) {
                    aggregatedPossibleValues[possibleValueIndex] = currentCell.possibleValues[possibleValueIndex] | aggregatedPossibleValues[possibleValueIndex];
                }
            }
        }

        return aggregatedPossibleValues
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
                if (inputGrid[rowIndex][colIndex].value !== 0) {
                    continue;
                }
                inputGrid[rowIndex][colIndex].possibleValues = getCellPossibleValues(inputGrid, rowIndex, colIndex);
            }
        }

        if (!trimBasedOnOtherPossibilities) {
            return inputGrid;
        }

        // Loop once more to refine possible values based on peers' possible values
        for (let rowIndex = 0; rowIndex < gridDimensions; rowIndex++) {
            for (let colIndex = 0; colIndex < gridDimensions; colIndex++) {
                // Exclude items that are already filled in
                if (inputGrid[rowIndex][colIndex].value !== 0) {
                    continue;
                }
                const currentCell = inputGrid[rowIndex][colIndex];

                // Eliminate based on possible values in the same row/col/box. If a number can only go in one cell in the row, it must go there. Get an array of the possible values and use XOR to find a unique possible value.
                const rowOtherPossibleValues = getRowPossibleValuesAggregated(inputGrid, rowIndex, colIndex);
                const colOtherPossibleValues = getColPossibleValuesAggregated(inputGrid, rowIndex, colIndex);
                const boxOtherPossibleValues = getBoxPossibleValuesAggregated(inputGrid, rowIndex, colIndex);

                // const otherPossibleValuesAggregated = rowOtherPossibleValues.map((value, index) => {
                //     return value | colOtherPossibleValues[index] | boxOtherPossibleValues[index]
                // })

                // console.log(`Row aggregated possible values for row ${rowIndex}, excluding column ${colIndex}: ${rowOtherPossibleValues}`);

                // loop through each aggregated possible value and XOR with the current cell possible values, if any are a 1, that must be its value (I think...)
                var uniquePossibleValueIndex = 0
                for (let uniqueSearchIndex = 0; uniqueSearchIndex < currentCell.possibleValues.length; uniqueSearchIndex++) {
                    if (currentCell.possibleValues[uniqueSearchIndex] == 1 && rowOtherPossibleValues[uniqueSearchIndex] == 0) {

                        if (uniquePossibleValueIndex !== 0) {
                            uniquePossibleValueIndex = 0;
                            break;
                        }

                        uniquePossibleValueIndex = uniqueSearchIndex;
                    }
                }

                if (uniquePossibleValueIndex > 0) {
                    currentCell.possibleValues.fill(0);
                    currentCell.possibleValues[uniquePossibleValueIndex] = 1;
                }

                // Repeat for column
                uniquePossibleValueIndex = 0
                for (let uniqueSearchIndex = 0; uniqueSearchIndex < currentCell.possibleValues.length; uniqueSearchIndex++) {
                    if (currentCell.possibleValues[uniqueSearchIndex] == 1 && colOtherPossibleValues[uniqueSearchIndex] == 0) {

                        if (uniquePossibleValueIndex !== 0) {
                            uniquePossibleValueIndex = 0;
                            break;
                        }

                        uniquePossibleValueIndex = uniqueSearchIndex;
                    }
                }

                if (uniquePossibleValueIndex > 0) {
                    currentCell.possibleValues.fill(0);
                    currentCell.possibleValues[uniquePossibleValueIndex] = 1;
                }

                // Repeat for box
                uniquePossibleValueIndex = 0
                for (let uniqueSearchIndex = 0; uniqueSearchIndex < currentCell.possibleValues.length; uniqueSearchIndex++) {
                    if (currentCell.possibleValues[uniqueSearchIndex] == 1 && boxOtherPossibleValues[uniqueSearchIndex] == 0) {

                        if (uniquePossibleValueIndex !== 0) {
                            uniquePossibleValueIndex = 0;
                            break;
                        }

                        uniquePossibleValueIndex = uniqueSearchIndex;
                    }
                }

                if (uniquePossibleValueIndex > 0) {
                    currentCell.possibleValues.fill(0);
                    currentCell.possibleValues[uniquePossibleValueIndex] = 1;
                }
            }
        }

        // Log to console for debugging
        // console.log("Updated Grid with Possible Values:");
        // console.log(inputGrid[0][4]);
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
        console.log("Display Grid updated");
    }, [displayGrid]);

    return <div>
        Sudoku Grid Component
        {displayGrid.map((row, rowIndex) => (
            <div key={rowIndex} style={{ display: 'flex' }}>
                {row.map((cell, cellIndex) => (
                    <div key={cellIndex} className={`${getCellClassName(rowIndex, cellIndex)} possibilities-${cell.possibleValues.filter(v => v === 1).length}`}>
                        {/* <GridCell
                            coordinateTuple={[rowIndex, cellIndex]}
                            value={cell.value}
                            possibleValues={cell.possibleValues}
                            changeCallback={updateCellValue}
                        /> */}
                        <div className="cell">
                            {cell.value === 0 ? (
                                <select name={`cell-${cell.value}`} id={`cell-${cell.value}`} onChange={(event) => { console.log(`Change detected at [${rowIndex}, ${cellIndex}] to new value of ${event.target.value}`); updateCellValue(rowIndex, cellIndex, parseInt(event.target.value)); }}>
                                    <option value="0"> </option>
                                    {cell.possibleValues.map((val, index) => index > 0 && val === 1 ? <option key={index} value={index}>{index}</option> : null)}
                                </select>
                            ) : <span className="fixedValue">{cell.value}</span>}
                        </div>
                    </div>
                ))}
            </div>
        ))}

        <button type="button" onClick={() => {
            updateClickedCount(clickedCount + 1);
            var updatedGrid = updateAllPossibleValues(displayGrid);
            setDisplayGrid([...updatedGrid]);
        }}>Update Possible Values ({clickedCount})</button>
        <br></br>
        <label>
            <input
                type="checkbox"
                checked={trimBasedOnOtherPossibilities}
                onChange={(e) => updateTrimBasedOnOtherPossibilities(e.target.checked)}
            />
            Trim Based on Other Possibilities
        </label>
    </div>;
}