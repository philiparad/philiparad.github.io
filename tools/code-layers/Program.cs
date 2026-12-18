using System.Text.Json;
using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.CSharp;
using Microsoft.CodeAnalysis.CSharp.Syntax;

// Inputs are bank source texts, never executed. A plan records rows, not a second copy of the answer.
var input = JsonSerializer.Deserialize<BankItem[][]>(File.ReadAllText(args[0]))!;
var output = new Dictionary<string, object>();
for(int i=0;i<input.Length;i++) foreach (var q in input[i]) {
    var src=string.Join("\n\n",q.lines.Where(s=>s.Contains(';')||s.Contains('{')&&s.Contains('}'))).Trim().Replace("\r\n","\n");
    if(src.Length==0) continue;
    var slash=i+"/"+q.id;
    uint stamp=2166136261;
    foreach(var c in src) stamp=unchecked((stamp^c)*16777619);
    var parses = new[]{("",""),("class Container {\n","\n}"),("class Container {\nvoid Run(){\n","\n}\n}")}.Select(pair=>{
        var t=CSharpSyntaxTree.ParseText(pair.Item1+src+pair.Item2);
        return (root:t.GetRoot(),skip:pair.Item1.Count(c=>c=='\n'),err:t.GetDiagnostics().Count(d=>d.Severity==DiagnosticSeverity.Error));
    }).OrderBy(t=>t.err).First();
    var lines=src.Split('\n');
    var mask=new int[lines.Length];
    Array.Fill(mask, -1);
    var root=parses.root;
    int line(SyntaxToken t) => t.GetLocation().GetLineSpan().StartLinePosition.Line-parses.skip;
    var hasMethod=root.DescendantNodes().Any(x=>x is BaseMethodDeclarationSyntax or LocalFunctionStatementSyntax or BaseTypeDeclarationSyntax && line(x.GetFirstToken())>=0);
    int Depth(SyntaxToken token){
        var ancestors=token.Parent!.AncestorsAndSelf().Where(x=>line(x.GetFirstToken())>=0).ToList();
        var statement=ancestors.OfType<StatementSyntax>().FirstOrDefault(s=>s is not BlockSyntax and not LocalFunctionStatementSyntax);
        if(statement==null) {
            if(ancestors.Any(x=>x is FieldDeclarationSyntax or PropertyDeclarationSyntax))return 1;
            return ancestors.Any(x=>x is ArrowExpressionClauseSyntax)?2:0;
        }
        var loops=ancestors.Count(x=>x is ForStatementSyntax or WhileStatementSyntax or ForEachStatementSyntax or DoStatementSyntax);
        var tests=ancestors.Count(x=>x is IfStatementSyntax or SwitchStatementSyntax);
        int depth=hasMethod?1:0;
        if(statement is ForStatementSyntax or WhileStatementSyntax or ForEachStatementSyntax or DoStatementSyntax)
            return depth+loops+tests-1;
        if(statement is IfStatementSyntax or SwitchStatementSyntax) return depth+loops+tests;
        if(statement is ReturnStatementSyntax or ThrowStatementSyntax && tests+loops==0)return 5;
        if(statement is LocalDeclarationStatementSyntax)return depth+loops+tests;
        if(statement is ExpressionStatementSyntax && loops+tests==0)return depth+1;
        return depth+loops+tests+1;
    }
    if(parses.err==0){
        foreach(var t in root.DescendantTokens().Where(t=>!t.IsMissing&&t.Span.Length>0)){
            var from=line(t);
            var to=t.GetLocation().GetLineSpan().EndLinePosition.Line-parses.skip;
            var level=Depth(t);
            for(int j=Math.Max(from,0);j<=Math.Min(to,lines.Length-1);j++)
                mask[j]=Math.Max(mask[j],level);
        }
        // A multi-line declaration or a block brace must stay with the statement it belongs to.
        foreach(var block in root.DescendantNodes().OfType<BlockSyntax>()){
            var head=block.Parent!;
            var h=line(head.GetFirstToken());var o=line(block.OpenBraceToken);var c=line(block.CloseBraceToken);
            if(h<0||o<0||c>=lines.Length||c<=o||o>=lines.Length) continue;
            if(head is ElseClauseSyntax) h= Math.Max(0,line(head.GetFirstToken()));
            if(h==o||lines[o].TrimStart().StartsWith("{"))mask[o]=mask[h];
            if(lines[c].Trim()=="}")mask[c]=mask[h];
        }
        for(int j=lines.Length-1;j>=0;j--)if(mask[j]<0)mask[j]=j<lines.Length-1?mask[j+1]:0;
    }
    // A malformed or indivisible fragment gets a single honest reveal, never a guessed syntax hierarchy.
    var distinct=mask.Distinct().OrderBy(x=>x).ToList();
    var mat=mask.Select(r=>Math.Min(3,distinct.IndexOf(r))).ToArray();
    if(parses.err>0||mat.Max()==0)Array.Fill(mat,1);
    output.Add(slash,new {hash=stamp, mask=string.Concat(mat), mode=parses.err>0?"fragment":mat.Min()>0?"unit":"syntax", given=q.given});
}
File.WriteAllText(args[1],JsonSerializer.Serialize(output));
record BankItem(string id,string[] lines,bool given);
