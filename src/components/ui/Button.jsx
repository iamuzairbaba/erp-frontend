import clsx from "clsx";

export function Button({ variant = "primary", size = "md", className, ...props }) {
  return (
    <button
      className={clsx("button", `button-${variant}`, `button-${size}`, className)}
      type={props.type || "button"}
      {...props}
    />
  );
}
