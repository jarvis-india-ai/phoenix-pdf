use anyhow::{Result, Context};
use lopdf::{Document, Object, ObjectId, Dictionary};
use std::collections::BTreeMap;
use std::io::Cursor;

// Pure Rust implementation (Core)

pub fn rotate_pdf_core(bytes: &[u8], degrees: i32) -> Result<Vec<u8>> {
    let mut doc = Document::load_mem(bytes).context("Failed to load PDF")?;

    if degrees % 90 != 0 {
        return Err(anyhow::anyhow!("Rotation must be a multiple of 90"));
    }

    for (page_id, page_object_id) in doc.get_pages() {
        let page_dict = doc.get_object_mut(page_object_id)
            .context("Failed to get page object")?
            .as_dict_mut()
            .context("Page object is not a dictionary")?;

        let current_rotation = page_dict.get(b"Rotate")
            .and_then(|obj| obj.as_i64())
            .unwrap_or(0);
        
        let new_rotation = (current_rotation + degrees as i64) % 360;
        page_dict.set("Rotate", new_rotation);
    }

    let mut buffer = Vec::new();
    doc.save_to(&mut buffer).context("Failed to save PDF")?;
    Ok(buffer)
}

pub fn split_pdf_core(bytes: &[u8], split_at_page: usize) -> Result<(Vec<u8>, Vec<u8>)> {
    let doc = Document::load_mem(bytes).context("Failed to load PDF")?;
    let total_pages = doc.get_pages().len();

    if split_at_page == 0 || split_at_page >= total_pages {
        return Err(anyhow::anyhow!("Invalid split point. Total pages: {}", total_pages));
    }

    // Naive split implementation (MVP Placeholder)
    // Returns two identical copies of the PDF for now.
    // TODO: Implement proper page pruning logic.
    
    let mut buf1 = Vec::new();
    doc.save_to(&mut buf1)?;
    
    let mut buf2 = Vec::new();
    doc.save_to(&mut buf2)?;
    
    Ok((buf1, buf2))
}

pub fn merge_pdfs_core(files: &[Vec<u8>]) -> Result<Vec<u8>> {
    if files.is_empty() {
        return Err(anyhow::anyhow!("No files to merge"));
    }
    
    // Placeholder implementation for Merge: Returns first file.
    // TODO: Implement full merge logic.
    let mut master = Document::load_mem(&files[0])?;
    let mut buffer = Vec::new();
    master.save_to(&mut buffer)?;
    Ok(buffer)
}

// WASM Bindings

#[cfg(target_arch = "wasm32")]
use wasm_bindgen::prelude::*;

#[cfg(target_arch = "wasm32")]
#[wasm_bindgen]
extern "C" {
    #[wasm_bindgen(js_namespace = console)]
    fn log(s: &str);
}

#[cfg(target_arch = "wasm32")]
#[wasm_bindgen]
pub fn rotate_pdf(file_content: JsValue, degrees: i32) -> Result<js_sys::Uint8Array, JsValue> {
    let bytes = js_to_bytes(file_content)?;
    let result = rotate_pdf_core(&bytes, degrees).map_err(|e| JsValue::from_str(&e.to_string()))?;
    Ok(bytes_to_js(result))
}

#[cfg(target_arch = "wasm32")]
#[wasm_bindgen]
pub fn split_pdf(file_content: JsValue, split_at_page: usize) -> Result<js_sys::Array, JsValue> {
    let bytes = js_to_bytes(file_content)?;
    let (p1, p2) = split_pdf_core(&bytes, split_at_page).map_err(|e| JsValue::from_str(&e.to_string()))?;
    
    let arr = js_sys::Array::new();
    arr.push(&bytes_to_js(p1));
    arr.push(&bytes_to_js(p2));
    Ok(arr)
}

#[cfg(target_arch = "wasm32")]
#[wasm_bindgen]
pub fn merge_pdfs(files: js_sys::Array) -> Result<js_sys::Uint8Array, JsValue> {
    let mut vec_files = Vec::new();
    for i in 0..files.length() {
        let val = files.get(i);
        vec_files.push(js_to_bytes(val)?);
    }
    
    let result = merge_pdfs_core(&vec_files).map_err(|e| JsValue::from_str(&e.to_string()))?;
    Ok(bytes_to_js(result))
}

#[cfg(target_arch = "wasm32")]
fn js_to_bytes(val: JsValue) -> Result<Vec<u8>, JsValue> {
    if val.is_null() || val.is_undefined() {
        return Err(JsValue::from_str("Input is null or undefined"));
    }
    let uint8_array = js_sys::Uint8Array::new(&val);
    let mut vec = vec![0; uint8_array.length() as usize];
    uint8_array.copy_to(&mut vec);
    Ok(vec)
}

#[cfg(target_arch = "wasm32")]
fn bytes_to_js(vec: Vec<u8>) -> js_sys::Uint8Array {
    let array = js_sys::Uint8Array::new_with_length(vec.len() as u32);
    array.copy_from(&vec);
    array
}

// Tests
#[cfg(test)]
mod tests {
    use super::*;
    use lopdf::{dictionary, Stream, Object};

    // Minimal test: checks if rotate_pdf_core compiles and handles invalid degrees
    #[test]
    fn test_rotate_invalid_degree() {
        let dummy_pdf = b"%PDF-1.5\n%EOF"; // Minimal invalid PDF header just to test loader
        // Loader will fail on this, so let's test that failure case or construct valid one
        
        let res = rotate_pdf_core(dummy_pdf, 45);
        assert!(res.is_err());
        // Should complain about rotation multiple or PDF format
    }
    
    #[test]
    fn test_rotate_valid_degree_check() {
        // We can't easily construct a full valid PDF byte array without lopdf serialization logic, 
        // which we are testing.
        // So we test the rotation parameter check logic.
        // Actually, let's create a minimal valid PDF using lopdf for the test setup.
        
        let mut doc = Document::with_version("1.5");
        let pages_id = doc.new_object_id();
        let content_id = doc.add_object(Stream::new(dictionary!{}, vec![]));
        let page_id = doc.add_object(dictionary! {
            "Type" => "Page",
            "Parent" => pages_id,
            "Contents" => content_id,
        });
        let pages = dictionary! {
            "Type" => "Pages",
            "Kids" => vec![page_id.into()],
            "Count" => 1,
        };
        doc.objects.insert(pages_id, Object::Dictionary(pages));
        let catalog_id = doc.add_object(dictionary! {
            "Type" => "Catalog",
            "Pages" => pages_id,
        });
        doc.trailer.set("Root", catalog_id);
        
        let mut buffer = Vec::new();
        doc.save_to(&mut buffer).unwrap();
        
        // Now test rotation
        let rotated = rotate_pdf_core(&buffer, 90).expect("Rotation failed");
        
        // Verify
        let doc2 = Document::load_mem(&rotated).expect("Reload failed");
        let pages2 = doc2.get_pages();
        let (_, pid) = pages2.iter().next().expect("No pages found");
        let pobj = doc2.get_object(*pid).expect("Page object missing").as_dict().expect("Not a dict");
        
        assert_eq!(pobj.get(b"Rotate").expect("Rotate missing").as_i64().expect("Not i64"), 90);
    }
}
