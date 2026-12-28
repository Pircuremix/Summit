import MarkdownIt from 'markdown-it';

// Notes remain offline. Disable raw HTML, remote resources and navigation.
const parser = new MarkdownIt({html:false, linkify:false, breaks:true})
  .disable(['image','link','autolink']);
export function markdown(text:string):string {
  return parser.render(text);
}
