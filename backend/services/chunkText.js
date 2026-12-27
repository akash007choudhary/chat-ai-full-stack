const chunkText= (pages)=>{
    const chunkSize = 800;
    const overlap = 100;
    const chunks=[];

    for(let page of pages){
        const text = page.text;
        let start = 0 ; 
        while(start<text.length){
            // what if page ka sze is chota thus we do this min
            const end = Math.min(start+chunkSize, text.length);
            const chunk = text.substring(start,end);
            chunks.push({
                pageNumber: page.pageNumber,
                chunkText: chunk,
            });
            if(end===text.length){
                break;
            }
            start  = end - overlap;
        }
    }
    return chunks;
};


module.exports  = chunkText;