const styles = {
  primary: 'btn btn--primary',
  rust: 'btn btn--rust',
  coral: 'btn btn--rust',
  ghost: 'btn btn--ghost',
  light: 'btn btn--light',
}

export default function Button({
  variant = 'primary',
  as: Tag = 'a',
  className = '',
  children,
  ...rest
}) {
  return (
    <Tag className={`${styles[variant]} cursor-pointer ${className}`} {...rest}>
      {children}
    </Tag>
  )
}
