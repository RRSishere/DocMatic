// DocMatic/frontend/src/custom.d.ts

// This declares that any import ending with .png, .jpg, .jpeg, .gif, .svg, .webp
// will resolve to a string (which will be the URL of the image after webpack processes it).
declare module '*.png' {
  const value: string;
  export default value;
}

declare module '*.jpg' {
  const value: string;
  export default value;
}

declare module '*.jpeg' {
  const value: string;
  export default value;
}

declare module '*.gif' {
  const value: string;
  export default value;
}

declare module '*.svg' {
  const value: string;
  export default value;
}

declare module '*.webp' {
  const value: string;
  export default value;
}