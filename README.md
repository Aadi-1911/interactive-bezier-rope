# Interactive Bézier Rope

This project demonstrates a cubic Bézier curve that reacts to user input like a flexible rope.

The two middle control points follow a spring-damping physics model, which creates smooth and natural motion when the mouse is moved.

The curve position is computed manually using the cubic Bézier equation, and tangents are visualized using the analytical derivative of the curve.

Everything is rendered in real time using the HTML Canvas API without relying on any animation, physics, or Bézier libraries.
