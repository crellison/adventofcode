from copy import deepcopy
from collections import defaultdict
from os.path import abspath, dirname
from typing import List, Dict, Tuple
from day5_dag import Graph
from itertools import combinations, chain

INPUT_FILE = abspath(dirname(abspath(__file__)) + "/../../input/2024/24-test-2.txt")


def get_input() -> Tuple[Graph, Dict]:
    [initial_state, gates] = open(INPUT_FILE).read().split("\n\n")
    op_dict = defaultdict(lambda: "VALUE")
    dag = Graph(True)
    for line in initial_state.split("\n"):
        if line == "":
            continue
        [gate_id, value] = line.split(":")
        dag.add_node(gate_id, int(value))
    for line in gates.split("\n"):
        if line == "":
            continue
        [left_id, op, right_id, _, gate_id] = line.split(" ")
        dag.add_edge(gate_id, left_id)
        dag.add_edge(gate_id, right_id)
        op_dict[gate_id] = op

    return dag, op_dict


def run_dag(dag: Graph, op_dict: Dict):
    ordering = dag.order_dag_nodes()
    for node in ordering:
        deps = [dag.nodes[x] for x in dag.get_deps(node)]
        if len(deps) == 0:
            continue
        if op_dict[node] == "VALUE":
            continue
        elif op_dict[node] == "AND":
            dag.nodes[node].value = deps[0].value & deps[1].value
        elif op_dict[node] == "OR":
            dag.nodes[node].value = deps[0].value | deps[1].value
        elif op_dict[node] == "XOR":
            dag.nodes[node].value = deps[0].value ^ deps[1].value
        else:
            raise ValueError(f"Unknown operation for gate {node}: {op_dict[node]}")


def get_number_for_gate_prefix(dag: Graph, prefix: str) -> int:
    prefix_nodes = sorted(
        [x for x in dag.nodes.values() if x.id.startswith(prefix)],
        key=lambda x: x.id,
        reverse=True,
    )
    return int("".join([str(x.value) for x in prefix_nodes]), 2)


def part_one(dag: Graph, op_dict: Dict) -> int:
    run_dag(dag, op_dict)
    return get_number_for_gate_prefix(dag, "z")


def part_two(dag: Graph, op_dict: Dict) -> int:
    """find the four pairs of nodes that need to be swapped for the x nodes + y nodes to sum to the z nodes"""
    gate_ops = defaultdict(set)
    for gate_id, op in op_dict.items():
        if gate_id.startswith("x") or gate_id.startswith("y"):
            continue
        gate_ops[f"{' '.join(sorted(dag.get_deps(gate_id)))} {op}"].add(gate_id)

    for gate_op, gate_ids in gate_ops.items():
        if len(gate_ids) == 1:
            continue
        print(f"{gate_op}: {gate_ids}")

    x_number = get_number_for_gate_prefix(dag, "x")
    y_number = get_number_for_gate_prefix(dag, "y")
    goal_number = x_number + y_number

    print(f"x: {x_number}, y: {y_number}, goal: {goal_number}")

    def check_pairing_swaps(pairs: Tuple) -> bool:
        cloned_dag = deepcopy(dag)
        cloned_op_dict = deepcopy(op_dict)

        def swap_gate_outputs(left_gate_id: str, right_gate_id: str):
            left_gate_deps = cloned_dag.nodes[left_gate_id].deps
            cloned_dag.nodes[left_gate_id].deps = cloned_dag.nodes[right_gate_id].deps
            cloned_dag.nodes[right_gate_id].deps = left_gate_deps
            left_op = cloned_op_dict[left_gate_id]
            right_op = cloned_op_dict[right_gate_id]
            cloned_op_dict[left_gate_id] = right_op
            cloned_op_dict[right_gate_id] = left_op

        for x, y in pairs:
            print(f"swapping {x} and {y}")
            swap_gate_outputs(x, y)

        run_dag(cloned_dag, cloned_op_dict)
        print(f"x: {get_number_for_gate_prefix(cloned_dag, 'x')}")
        print(f"y: {get_number_for_gate_prefix(cloned_dag, 'y')}")
        print(f"z: {get_number_for_gate_prefix(cloned_dag, 'z')}")
        if get_number_for_gate_prefix(cloned_dag, "z") == goal_number:
            print(f"Found solution: {pairs}")
            return True
        return False

    check_pairing_swaps((pair for pair in gate_ops.values() if len(pair) > 1))
    return ""

    gate_ids_to_consider = [
        x.id
        for x in dag.nodes.values()
        if not (x.id.startswith("x") or x.id.startswith("y"))
    ]
    print(f"{len(gate_ids_to_consider)} gate_ids_to_consider")
    gate_pairs = combinations(gate_ids_to_consider, 2)
    for pairings in combinations(gate_pairs, NUM_GATE_PAIRS):
        if check_pairing_swaps(pairings):
            return sorted(list(chain(*pairings)))
    return ""


if __name__ == "__main__":
    dag, op_dict = get_input()
    print(f"Part 1: {part_one(dag, op_dict)}")
    print(f"Part 2: {part_two(dag, op_dict)}")
