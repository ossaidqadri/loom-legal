import React, { useState } from "react";
import { useCollection } from "@/hooks/useCollection";
import cloudStore from "@/lib/cloudstore";
//import { v4 } from "uuid";

const TestList = () => {
    console.log('TestList rerendered');
    const [input, setInput] = useState("");
    
    const collection = useCollection(
        cloudStore.collection("users"), 
        cloudStore.query.limit(10).orderBy("user", "ASCENDING")
    );

    const handleAddItem = async () => {
        if (input.trim()) {
            await cloudStore.collection("users").insert({ 
                heading: input, 
                id: Math.random().toString() 
            });
            setInput("");
        }
    };

    const handleRemoveItem = async (id: string) => {
        await cloudStore.collection("users").remove(
            cloudStore.query.where("id", "EQUAL", id)
        );
    };

    return (
        <div className="border-transparent">
            <div className="mb-8">
                <div className="flex gap-4">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Enter message..."
                        className="flex-1 px-4 py-2 text-black rounded border"
                        onKeyPress={(e) => e.key === 'Enter' && handleAddItem()}
                    />
                    <button
                        onClick={handleAddItem}
                        className="px-6 py-2 bg-teal-600 hover:bg-teal-700 rounded font-bold"
                    >
                        SEND MESSAGE
                    </button>
                </div>
            </div>

            <ul className="list-none">
                {collection?.collection?.length ? (
                    collection.collection.map(({ heading, id }: any) => 
                        heading ? (
                            <li 
                                key={id}
                                className="flex w-full mb-8 justify-between items-center"
                            >
                                <h3 className="text-gray-300 flex-1 text-lg">
                                    {heading}
                                </h3>
                                <button
                                    onClick={() => handleRemoveItem(id)}
                                    className="ml-4 px-4 py-2 bg-red-600 hover:bg-red-700 rounded text-white font-bold"
                                >
                                    ✕
                                </button>
                            </li>
                        ) : null
                    )
                ) : (
                    <div className="flex justify-center items-center flex-col mt-20">
                        <img 
                            src="https://cdn.iconscout.com/icon/free/png-256/no-message-1442326-1218395.png"
                            alt="No messages"
                            className="w-40 filter invert mb-4"
                        />
                        <h3 className="text-xl text-gray-400">No Messages</h3>
                    </div>
                )}
            </ul>
        </div>
    );
};

export default TestList;