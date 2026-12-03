export default function Svg({ html, className = '', style }) {
  return <div className={className} style={style} dangerouslySetInnerHTML={{ __html: html }} />
}