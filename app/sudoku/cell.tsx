import { useState } from "react";

export function GridCell(props: {coordinateTuple: [number, number], value: number, possibleValues: number[], changeCallback: (rowIndex: number, columnIndex: number, newValue: number) => void}) {
    const [possibleValues, setPossibleValues] = useState(props.possibleValues ?? [1, 1, 1, 1, 1, 1, 1, 1, 1]);
    var displayValue = props.value !== 0 ? props.value.toString() : "";

    return <div className="cell">
        { props.value === 0 ? (
        <select name={`cell-${displayValue}`} id={`cell-${displayValue}`} onChange={(event) => { console.log(`Change detected at [${props.coordinateTuple[0]}, ${props.coordinateTuple[1]}] to new value of ${event.target.value}`); props.changeCallback(props.coordinateTuple[0], props.coordinateTuple[1], parseInt(event.target.value)); }}>
            <option value="0"> </option>
            {possibleValues.map((val, index) => index > 0 && val === 1 ? <option key={index} value={index}>{index}</option> : null)}
        </select>
        ) : <span className="fixedValue">{displayValue}</span>}
        </div>;
}