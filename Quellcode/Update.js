// SaiqoGuide 4.9.1 - JScript 5.8 / Windows Script Host. No website code is executed.
(function () {
    var SOURCE="https://www.wofwforever.com/en/guides/wow-forever-rogue-level-60-talents/";
    var MARKER="-- SaiqoPvP PvEData v1";
    var NODES=[[1, 1, 3, 0], [1, 1, 2, 0], [1, 1, 5, 0], [1, 2, 3, 0], [1, 2, 2, 0], [1, 2, 3, 0], [1, 3, 2, 0], [1, 3, 1, 0], [1, 3, 2, 3], [1, 4, 5, 0], [1, 4, 1, 0], [1, 4, 5, 0], [1, 5, 5, 0], [1, 5, 1, 0], [1, 5, 2, 0], [1, 6, 3, 0], [1, 7, 1, 14], [2, 1, 3, 0], [2, 1, 2, 0], [2, 1, 5, 0], [2, 2, 3, 0], [2, 2, 3, 0], [2, 2, 3, 0], [2, 2, 2, 0], [2, 3, 2, 0], [2, 3, 1, 22], [2, 3, 2, 0], [2, 4, 2, 0], [2, 4, 1, 0], [2, 4, 2, 23], [2, 4, 3, 0], [2, 5, 2, 0], [2, 5, 1, 0], [2, 5, 5, 0], [2, 6, 5, 0], [2, 7, 1, 33], [3, 1, 3, 0], [3, 1, 3, 0], [3, 1, 5, 0], [3, 2, 2, 0], [3, 2, 3, 0], [3, 2, 3, 0], [3, 2, 2, 0], [3, 3, 3, 0], [3, 3, 1, 0], [3, 3, 3, 0], [3, 4, 2, 0], [3, 4, 1, 0], [3, 4, 2, 43], [3, 5, 2, 0], [3, 5, 1, 0], [3, 5, 1, 46], [3, 6, 5, 0], [3, 7, 1, 51]];
    var SPEC=["Assassination","Combat","Subtlety"];
    function fail(msg) { throw new Error(msg); }
    function validate(code, spec, output) {
        if (!/^[0-9-]{1,60}$/.test(code)) fail("Ungueltiger Rangcode");
        var groups=code.split("-"), ranks=[], counts=[0,0,0], offsets=[0,0,0], i, n, r;
        if(groups.length>3) fail("Zu viele Talentbaeume");
        for (i=0;i<NODES.length;i++) {
            n=NODES[i]; var k=n[0]-1; var g=groups[k]||"";
            r=+(g.charAt(offsets[k]++)||"0");
            if (r>n[2]) fail("Talent ueber Maximalrang");
            ranks.push(r); counts[k]+=r;
        }
        for(i=0;i<groups.length;i++) if(groups[i].length>offsets[i]) fail("Zu viele Talente");
        if(counts[0]+counts[1]+counts[2]!==51||counts[spec]<21||counts[spec]<counts[(spec+1)%3]||counts[spec]<counts[(spec+2)%3]) fail("Falsche Spezialisierung oder Punktzahl");
        var lower=0,total=0,row=0,tree=0;
        for(i=0;i<NODES.length;i++){
            n=NODES[i];r=ranks[i];
            if(n[0]!==tree){tree=n[0];row=0;total=0;}
            if(n[1]!==row){row=n[1];lower=total;}
            if(r>0&&(lower<(row-1)*5||(n[3]&&ranks[n[3]-1]!==NODES[n[3]-1][2]))) fail("Talentvoraussetzung fehlt");
            total+=r;
        }
        if(output)output.ranks=ranks;
        return counts;
    }
    function parse(html) {
        if(typeof html!=="string"||html.length>2500000) fail("Ungueltige Guide-Antwort");
        var sections=[], re=/<h2\b[^>]*>([\s\S]*?)<\/h2\s*>/gi, m, codes=[], i;
        while((m=re.exec(html))!==null){
            var head=m[1].replace(/<[^>]*>/g," ").replace(/&nbsp;|&#160;/gi," ").replace(/\s+/g," ");
            var label=/Recommended\s+(Assassination|Combat|Subtlety)\s+build\s+(\d{1,2})\s*\/\s*(\d{1,2})\s*\/\s*(\d{1,2})/i.exec(head);
            sections.push({start:re.lastIndex,end:m.index,label:label});
        }
        for(i=0;i<sections.length;i++){
            var h=sections[i].label;if(!h)continue;
            var spec=-1;for(var j=0;j<3;j++)if(h[1].toLowerCase()===SPEC[j].toLowerCase())spec=j;
            if(spec<0||codes[spec])fail("Mehrdeutige Build-Ueberschrift");
            var block=html.substring(sections[i].start,i+1<sections.length?sections[i+1].end:html.length);
            var links=/\bhref\s*=\s*["']https:\/\/www\.wowhead\.com\/forever\/(?:[a-z]{2}\/)?talent-calc\/rogue\/vkndmh([0-9-]{1,60})(?:_t\d+)?\/?(?:[?#][^"']*)?["']/gi;
            var hit, code=null;
            while((hit=links.exec(block))!==null){if(code&&code!==hit[1])fail("Mehrdeutige Talentlinks");code=hit[1];}
            if(!code)fail("Kein passender Forever-Talentlink");
            var p=validate(code,spec);
            if(p[0]!==+h[2]||p[1]!==+h[3]||p[2]!==+h[4])fail("Punktverteilung stimmt nicht");
            codes[spec]=code;
        }
        if(!codes[0]||!codes[1]||!codes[2])fail("Nicht alle drei PvE-Builds gefunden");
        return codes;
    }
    function payload(codes,stamp) {
        if(!/^\d\d\.\d\d\.\d{4}$/.test(stamp)) fail("Ungueltiges Datum");
        for(var i=0;i<3;i++)validate(codes[i],i);
        return MARKER+'\nlocal _, A = ...\nif not A.rogue then return end\nlocal T=A.plan\nlocal codes={\n    "'+codes.join('",\n    "')+'",\n}\nlocal builds={}\nfor i=1,3 do\n    local ranks=T.decode(codes[i])\n    if not ranks or T.valid(ranks)~=51 then return end\n    local sums=T.sums(ranks)\n    if sums[i]<21 or sums[i]<sums[i%3+1] or sums[i]<sums[(i+1)%3+1] then return end\n    builds[i]={name="PvE \\194\\183 "..T.names[i],code=codes[i]}\nend\nT.examples=builds\nA.pveDate="'+stamp+'"\n';
    }
    var PVP="-- SaiqoPvP GuideData v1", KEYS=["assa","combat","sub"];
    // One-based indices from the 4.9.1 TalentData.lua. Use the same checks as the planner.
    var FIELDS=["hemo","cold","ghost","boot","mark","mutilate","prep","premed","flurry","rush","riposte","venom","ambush"];
    var INDEX=[52,11,48,53,54,17,51,45,33,36,26,14,42];
    function lines(text){return text.replace(/\r\n?/g,"\n");}
    function pvpBuilds(text){
        var rows=lines(text).replace(/\n$/,"").split("\n"), i,j,seen={},mains=[0,0,0],result=[];
        if(rows.length!==12 || rows[0]!==PVP || rows[1]!=="local _, A = ..." ||
           rows[2]!=="if not A.rogue then return end" || !/^A\.guideDate="\d{2}\.\d{2}\.\d{4}"$/.test(rows[3]) ||
           rows[4]!=="A.guideData={" || rows[11]!=="}")fail("PvP-Datenformat unbekannt");
        for(i=0;i<6;i++){
            var row=/^ \{profile="(assa|combat|sub)", tier="([SABCDF][+-]?)", main=(true|false), assa=(\d{1,2}), combat=(\d{1,2}), sub=(\d{1,2}), dps=([1-9]\d{0,4}), calc="vkndmh([0-9-]{1,60})", skills=\{([a-z0-9=,]*)\}\},$/.exec(rows[5+i]);
            var spec=Math.floor(i/2);
            if(!row || row[1]!==KEYS[spec])fail("PvP-Build fehlt oder falsche Reihenfolge");
            var out={},points=validate(row[8],spec,out),skills="",id=out.ranks.join(",");
            if(seen[id])fail("Doppelter PvP-Build");
            seen[id]=true;
            for(j=0;j<3;j++)if(points[j]!==+row[j+4])fail("PvP-Talentlink passt nicht zu den Punkten");
            for(j=0;j<INDEX.length;j++){
                var rank=out.ranks[INDEX[j]-1];
                if(rank)skills+=FIELDS[j]+"="+rank+",";
            }
            if(skills!==row[9])fail("PvP-Talentlink passt nicht zu den Faehigkeiten");
            if(row[3]==="true")mains[spec]++;
            result.push(row[8]);
        }
        for(i=0;i<3;i++)if(mains[i]!==1)fail("Kein eindeutiger Hauptbuild");
        return result;
    }
    function compatible(toc,pvp,pve){
        var t="\n"+lines(toc)+"\n";
        return t.indexOf("\n## Author: SaiqoPvP\n")>=0 && t.indexOf("\nGuideData.lua\n")>=0 &&
            t.indexOf("\nPvEData.lua\n")>=0 && t.indexOf("\nTalentData.lua\n")>=0 &&
            lines(pvp).indexOf(PVP+"\n")===0 && lines(pve).indexOf(MARKER+"\n")===0;
    }
    function install(fs,target,content,read) {
        var dir=fs.GetParentFolderName(target), tmp=fs.BuildPath(dir,fs.GetTempName());
        var backup=fs.BuildPath(dir,fs.GetTempName()+".bak");
        var stream=fs.CreateTextFile(tmp,false,false);
        try{
            try{stream.Write(content);}finally{stream.Close();}
            if(lines(read(tmp))!==lines(content))fail("Schreibpruefung fehlgeschlagen");
            fs.MoveFile(target,backup);
            try{fs.MoveFile(tmp,target);}
            catch(e){
                try{fs.MoveFile(backup,target);}
                catch(restore){fail("Originaldatei manuell wiederherstellen aus "+backup);}
                throw e;
            }
            try{fs.DeleteFile(backup);}catch(ignore){}
        }finally{if(fs.FileExists(tmp))fs.DeleteFile(tmp);}
    }
    function run() {
        var fs=new ActiveXObject("Scripting.FileSystemObject"), shell=new ActiveXObject("WScript.Shell");
        var root=fs.GetParentFolderName(fs.GetParentFolderName(WScript.ScriptFullName));
        function path(d,f){return fs.BuildPath(d,f);}
        function read(file){
            if(fs.GetFile(file).Size>150000)fail("Datei zu gross");
            var t=fs.OpenTextFile(file,1,false);
            try{return t.ReadAll();}finally{t.Close();}
        }
        function valid(dir){
            try{return compatible(read(path(dir,"SaiqoPvP.toc")),read(path(dir,"GuideData.lua")),read(path(dir,"PvEData.lua")));}
            catch(e){return false;}
        }
        function locate(raw){
            var d=String(raw).replace(/^\s+|\s+$/g,"").replace(/^"|"$/g,"");
            if(!d)return "";
            try{
                if(valid(d))return fs.GetAbsolutePathName(d);
                var child=path(d,"SaiqoPvP");
                if(valid(child))return fs.GetAbsolutePathName(child);
            }catch(ignore){}
            return "";
        }
        function write(file,data){
            var f=fs.CreateTextFile(file,false,false);
            try{f.Write(data);}finally{f.Close();}
        }
        function pvpUpdate(){
            // The helper writes only to an isolated folder. Never load the downloaded Lua as code.
            var stage=path(fs.GetSpecialFolder(2).Path,fs.GetTempName());
            var exe=path(root,"SaiqoGuide-PvP.exe");
            if(!fs.FileExists(exe))fail("SaiqoGuide-PvP.exe fehlt");
            if((stage+exe).indexOf("%")!==-1)fail("Bitte einen Pfad ohne Prozentzeichen verwenden");
            fs.CreateFolder(stage);
            try{
                write(path(stage,"SaiqoPvP.toc"),"## Author: SaiqoPvP\nGuideData.lua\n");
                var f=path(stage,"GuideData.lua");
                write(f,PVP+"\n");
                var status=shell.Run('"'+exe+'" "'+stage+'"',1,true);
                if(status!==0)fail("Abruf fehlgeschlagen");
                var data=read(f);
                pvpBuilds(data);
                return data;
            }finally{try{fs.DeleteFolder(stage,true);}catch(ignore){}}
        }
        function pveUpdate(){
            var http=new ActiveXObject("WinHttp.WinHttpRequest.5.1");
            http.SetTimeouts(10000,10000,15000,20000);
            http.Open("GET",SOURCE,false);
            http.SetRequestHeader("User-Agent","SaiqoGuide/4.9.1 (public PvE talent-link reader)");
            http.Send();
            if(http.Status!==200)fail("HTTP "+http.Status);
            var codes=parse(String(http.ResponseText)), d=new Date();
            function pad(n){return n<10?"0"+n:String(n);}
            return payload(codes,pad(d.getUTCDate())+"."+pad(d.getUTCMonth()+1)+"."+d.getUTCFullYear());
        }
        var dir=locate(WScript.Arguments.length?WScript.Arguments.Item(0):root);
        if(!dir&&!WScript.Arguments.length){
            var locations=["%ProgramFiles(x86)%","%ProgramFiles%"];
            for(var k=0;k<locations.length&&!dir;k++){
                var pf=shell.ExpandEnvironmentStrings(locations[k]);
                if(pf!==locations[k])dir=locate(path(pf,"World of Warcraft\\_forever_\\Interface\\AddOns"));
            }
        }
        if(!dir){
            WScript.Echo("Ziehe deinen entpackten Ordner SaiqoPvP oder AddOns hierher und druecke Enter:");
            dir=locate(WScript.StdIn.ReadLine());
        }
        if(!dir)fail("Kein kompatibles SaiqoPvP-Verzeichnis. Bitte die Installation von 4.9.1 pruefen.");
        var version=/^## Version:\s*([^\r\n]+)/m.exec(read(path(dir,"SaiqoPvP.toc")));
        WScript.Echo("SaiqoGuide 4.9.1 | SaiqoPvP "+(version?version[1]:"?")+"\nZiel: "+dir);
        function update(label,name,fetch,count){
            try{
                var target=path(dir,name), old=read(target), data=fetch();
                if(!valid(dir)||read(target)!==old)fail("Addon wurde waehrend des Abrufs geaendert. Bitte erneut starten");
                if(lines(old)===lines(data)){WScript.Echo(label+": bereits aktuell.");return true;}
                install(fs,target,data,read);
                WScript.Echo(label+": "+count+" Builds geprueft und gespeichert.");
                return true;
            }catch(e){WScript.Echo(label+": kein Update. "+e.message);return false;}
        }
        var pvp=update("PvP","GuideData.lua",pvpUpdate,6);
        var pve=update("PvE","PvEData.lua",pveUpdate,3);
        if(pvp||pve)WScript.Echo("WoW starten oder /reload eingeben. Mit /saiqo talente vergleichen.");
        return pvp&&pve?0:1;
    }
    if(typeof module!=="undefined"&&module.exports)module.exports={parse:parse,validate:validate,payload:payload,pvpBuilds:pvpBuilds,compatible:compatible,install:install};
    else try{WScript.Quit(run());}catch(e){WScript.Echo("Fehler: "+e.message);WScript.Quit(1);}
}());
