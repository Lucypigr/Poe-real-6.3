// Solve in parent space: glTF's reflected root makes world quaternion offsets unsafe.
import {
  Vector3 as V,
  Quaternion as Q,
  TransformNode,
  Matrix,
} from "@babylonjs/core";

export function gripRig(root: TransformNode) {
  const joints = root.getChildTransformNodes();
  const bone = (s: string) => joints.find((n) => n.name === s)!;
  const arms = ["r", "l"].map((side) =>
    ["upperarm", "lowerarm", "handslot"].map((n) => bone(n + "." + side)),
  );
  const backup = new Map<TransformNode, Q>();
  function clear() {
    for (const [n, q] of backup) n.rotationQuaternion!.copyFrom(q);
    backup.clear();
  }
  function aim(node: TransformNode, from: V, to: V) {
    const inv = (node.parent as TransformNode)
      .computeWorldMatrix(true)
      .clone()
      .invert();
    const local = (v: V) => V.TransformNormal(v, inv).normalize();
    const q = node.rotationQuaternion!;
    if (!backup.has(node)) backup.set(node, q.clone());
    Q.FromUnitVectorsToRef(local(from), local(to), Q.Identity()).multiplyToRef(
      q,
      q,
    );
    node.computeWorldMatrix(true);
  }
  const at = (n: TransformNode) => n.computeWorldMatrix(true).getTranslation();
  const up = V.Up();
  function solve(i: number, target: V, out: V) {
    const [upper, lower, palm] = arms[i];
    const a = at(upper),
      b = at(lower),
      c = at(palm);
    const u = V.Distance(a, b),
      v = V.Distance(b, c);
    const dir = target.subtract(a);
    const d = Math.min(
      u + v - 0.0002,
      Math.max(Math.abs(u - v) + 0.0002, dir.length()),
    );
    dir.normalize();
    const x = (u * u - v * v + d * d) / (2 * d);
    const pole = out.scale(0.72).subtract(up);
    const bend = pole.subtract(dir.scale(V.Dot(dir, pole))).normalize();
    const elbow = a
      .add(dir.scale(x))
      .add(bend.scale(Math.sqrt(Math.max(0, u * u - x * x))));
    aim(upper, b.subtract(a), elbow.subtract(a));
    const pivot = at(lower);
    aim(lower, at(palm).subtract(pivot), target.subtract(pivot));
  }
  function pointWeapon(slot: TransformNode, axis: V, front: V) {
    const basis = (k: V) =>
      V.TransformNormal(k, slot.computeWorldMatrix(true)).normalize();
    aim(slot, basis(up), axis);
    const old = basis(V.Right());
    const angle = Math.atan2(
      V.Dot(V.Cross(old, front), axis),
      V.Dot(old, front),
    );
    aim(slot, old, V.TransformNormal(old, Matrix.RotationAxis(axis, angle)));
  }
  function pose(base: number, yaw: number, phase: number, spell: boolean) {
    const forward = new V(Math.sin(yaw), 0, Math.cos(yaw));
    const side = new V(forward.z, 0, -forward.x);
    const R = at(arms[0][0]),
      L = at(arms[1][0]);
    if (V.Dot(R.subtract(L), side) < 0) side.scaleInPlace(-1);
    const mid = V.Center(R, L);
    const point = (x: number, y: number, z: number) =>
      mid.add(side.scale(x)).add(up.scale(y)).add(forward.scale(z));
    // phase -1 is the wind-up, 0 is release, 1 is recovery. 2 is idle.
    const load = phase === 2 ? 0 : Math.sin((Math.PI * (phase + 1)) / 2);
    const sweep = phase === 2 ? 0 : -Math.sin(phase * Math.PI) * 0.32;
    const bow = base >= 25 && base <= 27;
    const staff = base >= 28;
    const axis = bow
      ? up
      : side
          .scale((staff ? 0.83 : 0.59) + sweep)
          .add(forward.scale(0.47 + load * 0.55))
          .add(
            up.scale(
              (staff ? 1.18 : 0.84) + sweep - load * (spell ? 0.44 : 0.87),
            ),
          )
          .normalize();
    const socket = arms[0][2];
    if (bow) {
      // Align the slot's local X with the back of the bow. The nock is -.13 along X.
      const outward = side
        .scale(0.9 - load * 0.35)
        .add(forward.scale(0.35 + load * 0.56))
        .normalize();
      solve(0, point(0.135, -0.18 + 0.16 * load, 0.396 + 0.136 * load), side);
      pointWeapon(socket, axis, outward);
      solve(
        1,
        at(socket).subtract(outward.scale(0.13 * Math.abs(root.scaling.x))),
        side.negate(),
      );
    } else {
      const center = point(
        0.012 + sweep * 0.25,
        -0.225 + 0.144 * load + 0.16 * sweep,
        0.505 + 0.08 * load,
      );
      solve(0, center.add(axis.scale(0.099)), side);
      pointWeapon(
        socket,
        axis,
        forward.subtract(axis.scale(V.Dot(forward, axis))).normalize(),
      );
      solve(
        1,
        at(socket).subtract(axis.scale(0.218 * Math.abs(root.scaling.x))),
        side.negate(),
      );
    }
  }
  return { clear, pose };
}
